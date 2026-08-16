const { pool } = require('../config/postgres');
const { OrderEntity, OrderItemEntity, PaymentEntity, ProductPriceEntity, InventoryEntity } = require('../models/postgres');
const paymentService = require('./payments/payment.service');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/apiError');
const logger = require('../utils/logger');

/**
 * Orders & Checkout Service
 * Enforces PostgreSQL as authoritative SSoT for prices, inventory deductions, and order transactions.
 */
class OrdersService {
  /**
   * Place an order with transactional inventory deduction and authoritative price verification.
   * Order is initially created with status 'PENDING' and payment_status 'PENDING'.
   * @param {string|null} userId - Authenticated user ID (or null for guest checkout)
   * @param {Object} orderData - Order payload (items, shippingAddress, deliveryMethod, paymentMethod, notes, successUrl, cancelUrl)
   * @returns {Promise<Object>} - Created order with item snapshots and Stripe payment session
   */
  static async createOrder(userId, orderData) {
    const {
      items = [],
      shippingAddress = {},
      billingAddress = null,
      deliveryMethod = 'STANDARD',
      paymentMethod = 'CARD',
      guestEmail = null,
      notes = null,
      successUrl = null,
      cancelUrl = null
    } = orderData;

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new BadRequestError('Order must contain at least one item.');
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
      throw new BadRequestError('Valid shipping address is required.');
    }

    // Delivery fee mapping
    const deliveryFees = {
      standard: 0.00,
      STANDARD: 0.00,
      express: 15.00,
      EXPRESS: 15.00,
      overnight: 25.00,
      OVERNIGHT: 25.00
    };
    const shippingFee = deliveryFees[deliveryMethod] !== undefined ? deliveryFees[deliveryMethod] : 0.00;

    const client = await pool.connect();
    let createdOrder;
    let validatedItems = [];

    try {
      await client.query('BEGIN');

      let subtotal = 0;

      // 1. Process each item: verify authoritative price and lock/decrement inventory
      for (const item of items) {
        const sku = (item.sku || item.variantSku || '').trim();
        const quantity = parseInt(item.quantity, 10);

        if (!sku) {
          throw new BadRequestError('Item missing SKU reference.');
        }
        if (!quantity || quantity <= 0) {
          throw new BadRequestError(`Invalid quantity for SKU: ${sku}`);
        }

        // A. Authoritative Price Check from PostgreSQL
        const priceRes = await client.query(
          `SELECT * FROM product_prices WHERE variant_sku = $1 AND is_active = TRUE`,
          [sku]
        );
        const priceRow = priceRes.rows[0];

        if (!priceRow || priceRow.price === null || priceRow.price === undefined) {
          throw new BadRequestError(`Authoritative price not found or inactive for SKU: ${sku}`);
        }

        const authoritativePrice = parseFloat(priceRow.price);
        if (isNaN(authoritativePrice) || authoritativePrice < 0) {
          throw new BadRequestError(`Invalid price configuration for SKU: ${sku}`);
        }

        // B. Authoritative Stock Check & Atomic Deduction (FOR UPDATE lock)
        const invRes = await client.query(
          `SELECT * FROM inventory WHERE sku = $1 FOR UPDATE`,
          [sku]
        );
        const invRow = invRes.rows[0];

        if (!invRow) {
          throw new BadRequestError(`Inventory record not found for SKU: ${sku}`);
        }

        if (invRow.quantity_available < quantity) {
          throw new BadRequestError(
            `Insufficient stock for "${item.productTitle || sku}". Requested: ${quantity}, Available: ${invRow.quantity_available}`
          );
        }

        // Decrement stock
        await client.query(
          `UPDATE inventory 
           SET quantity_available = quantity_available - $1, 
               updated_at = CURRENT_TIMESTAMP 
           WHERE sku = $2`,
          [quantity, sku]
        );

        const lineTotal = authoritativePrice * quantity;
        subtotal += lineTotal;

        validatedItems.push({
          productMongoId: item.productMongoId || priceRow.product_mongo_id || 'unknown',
          variantSku: sku,
          productTitle: item.productTitle || item.title || priceRow.variant_name || sku,
          variantName: item.variantName || priceRow.variant_name || null,
          productImage: item.productImage || item.image || null,
          productSlug: item.productSlug || item.slug || null,
          unitPrice: authoritativePrice,
          quantity,
          lineTotal
        });
      }

      // 2. Compute Financial Totals
      const taxRate = 0.08;
      const taxAmount = parseFloat((subtotal * taxRate).toFixed(2));
      const discountAmount = 0.00;
      const grandTotal = parseFloat((subtotal + shippingFee + taxAmount - discountAmount).toFixed(2));

      // 3. Generate Unique Order Number
      const orderNumber = `ORD-2026-${Math.floor(100000 + Math.random() * 900000)}`;

      // 4. Insert Pending Order Record (Strict Non-Presumptive State)
      const orderRes = await client.query(
        `INSERT INTO orders (
          order_number, user_id, guest_email, status, currency, subtotal, 
          shipping_fee, tax_amount, discount_amount, total, shipping_address, 
          billing_address, payment_method, payment_status, delivery_method, notes
        ) VALUES (
          $1, $2, $3, 'PENDING', 'USD', $4, 
          $5, $6, $7, $8, $9, 
          $10, $11, 'PENDING', $12, $13
        ) RETURNING *`,
        [
          orderNumber,
          userId || null,
          guestEmail || shippingAddress.email || null,
          subtotal,
          shippingFee,
          taxAmount,
          discountAmount,
          grandTotal,
          JSON.stringify(shippingAddress),
          billingAddress ? JSON.stringify(billingAddress) : null,
          paymentMethod.toUpperCase(),
          deliveryMethod.toUpperCase(),
          notes
        ]
      );

      createdOrder = orderRes.rows[0];

      // 5. Insert Immutable Order Items Snapshots
      for (const vItem of validatedItems) {
        await client.query(
          `INSERT INTO order_items (
            order_id, product_mongo_id, variant_sku, product_title, variant_name, 
            product_image, product_slug, unit_price, quantity, line_total
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            createdOrder.id,
            vItem.productMongoId,
            vItem.variantSku,
            vItem.productTitle,
            vItem.variantName,
            vItem.productImage,
            vItem.productSlug,
            vItem.unitPrice,
            vItem.quantity,
            vItem.lineTotal
          ]
        );
      }

      await client.query('COMMIT');
      logger.info(`[OrdersService]: Pending Order ${orderNumber} created. Reserved ${validatedItems.length} SKUs.`);
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error(`[OrdersService]: Order placement transaction failed: ${error.message}`);
      throw error;
    } finally {
      client.release();
    }

    // 6. Generate Real Stripe Checkout Session via PaymentService
    let paymentSession = null;
    try {
      paymentSession = await paymentService.createPaymentSession({
        orderId: createdOrder.id,
        successUrl,
        cancelUrl,
        customerEmail: guestEmail || shippingAddress.email || null
      });
    } catch (err) {
      logger.warn(`[OrdersService]: Payment session generation fallback: ${err.message}`);
    }

    return {
      ...createdOrder,
      items: validatedItems,
      paymentSession: paymentSession ? {
        sessionId: paymentSession.sessionId,
        checkoutUrl: paymentSession.checkoutUrl,
        clientSecret: paymentSession.clientSecret
      } : null
    };
  }

  /**
   * Cancel an order and restore reserved stock back to inventory
   */
  static async cancelOrder(orderId, userId = null, isAdmin = false) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const orderRes = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
      const order = orderRes.rows[0];

      if (!order) {
        throw new NotFoundError('Order not found.');
      }

      if (!isAdmin && userId && order.user_id && order.user_id !== userId) {
        throw new ForbiddenError('Unauthorized to cancel this order.');
      }

      if (order.status === 'CANCELLED') {
        await client.query('COMMIT');
        return order;
      }

      // Mark order CANCELLED and payment CANCELLED
      await client.query(`UPDATE orders SET status = 'CANCELLED', payment_status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [orderId]);
      await client.query(`UPDATE payments SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP WHERE order_id = $1`, [orderId]);

      // Restore inventory quantities
      const itemsRes = await client.query('SELECT variant_sku, quantity FROM order_items WHERE order_id = $1', [orderId]);
      for (const it of itemsRes.rows) {
        await client.query(
          `UPDATE inventory 
           SET quantity_available = quantity_available + $1, updated_at = CURRENT_TIMESTAMP 
           WHERE sku = $2`,
          [it.quantity, it.variant_sku]
        );
      }

      await client.query('COMMIT');
      logger.info(`[OrdersService]: Order ${order.order_number} cancelled and stock restored.`);
      return { ...order, status: 'CANCELLED', payment_status: 'CANCELLED' };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Retrieve order history for a specific customer
   */
  static async getUserOrders(userId) {
    const orders = await OrderEntity.findByUserId(userId);
    if (!orders || orders.length === 0) {
      return [];
    }

    const orderIds = orders.map((o) => o.id);
    const allItems = await OrderItemEntity.batchFindByOrderIds(orderIds);

    const itemsByOrderId = new Map();
    allItems.forEach((item) => {
      if (!itemsByOrderId.has(item.order_id)) {
        itemsByOrderId.set(item.order_id, []);
      }
      itemsByOrderId.get(item.order_id).push(item);
    });

    return orders.map((o) => ({
      ...o,
      items: itemsByOrderId.get(o.id) || []
    }));
  }

  /**
   * Get single order by ID or order number with ownership verification
   */
  static async getOrderById(orderIdentifier, userId = null, isAdmin = false) {
    let order = null;
    if (orderIdentifier.includes('-') && orderIdentifier.startsWith('ORD-')) {
      order = await OrderEntity.findByOrderNumber(orderIdentifier);
    } else {
      order = await OrderEntity.findById(orderIdentifier);
    }

    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (!isAdmin && userId && order.user_id && order.user_id !== userId) {
      throw new ForbiddenError('Unauthorized to access this order.');
    }

    const items = await OrderItemEntity.findByOrderId(order.id);
    const payments = await PaymentEntity.findByOrderId(order.id);

    return {
      ...order,
      items,
      payment: payments[0] || null
    };
  }

  /**
   * Admin: List all orders
   */
  static async listAllOrders(limit = 50, offset = 0) {
    const orders = await OrderEntity.listAll(limit, offset);
    if (orders.length === 0) return [];

    const orderIds = orders.map((o) => o.id);
    const allItems = await OrderItemEntity.batchFindByOrderIds(orderIds);

    const itemsByOrderId = new Map();
    allItems.forEach((item) => {
      if (!itemsByOrderId.has(item.order_id)) {
        itemsByOrderId.set(item.order_id, []);
      }
      itemsByOrderId.get(item.order_id).push(item);
    });

    return orders.map((o) => ({
      ...o,
      items: itemsByOrderId.get(o.id) || []
    }));
  }

  /**
   * Admin: Update order fulfillment status
   */
  static async updateOrderStatus(orderId, status) {
    const updated = await OrderEntity.updateStatus(orderId, status);
    if (!updated) {
      throw new NotFoundError('Order not found.');
    }
    return updated;
  }
}

module.exports = OrdersService;
