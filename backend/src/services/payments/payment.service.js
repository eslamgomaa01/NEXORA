const { pool } = require('../../config/postgres');
const { OrderEntity, OrderItemEntity, PaymentEntity, InventoryEntity } = require('../../models/postgres');
const StripePaymentProvider = require('./stripe.provider');
const { BadRequestError, NotFoundError } = require('../../utils/apiError');
const logger = require('../../utils/logger');

/**
 * Payment Orchestration & Transaction State Machine
 */
class PaymentService {
  constructor() {
    this.provider = new StripePaymentProvider();
  }

  /**
   * Create a payment checkout session for an order
   */
  async createPaymentSession({ orderId, successUrl, cancelUrl, customerEmail = null }) {
    const order = await OrderEntity.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (order.payment_status === 'PAID') {
      throw new BadRequestError('Order has already been paid.');
    }

    const items = await OrderItemEntity.findByOrderId(order.id);

    const defaultSuccessUrl = successUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout?success=true&order_number=${order.order_number}&session_id={CHECKOUT_SESSION_ID}`;
    const defaultCancelUrl = cancelUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout?canceled=true&order_number=${order.order_number}`;

    const session = await this.provider.createPaymentSession({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: parseFloat(order.total),
      currency: order.currency || 'USD',
      customerEmail: customerEmail || order.guest_email || order.shipping_address?.email || null,
      items: items.map((it) => ({
        sku: it.variant_sku,
        productTitle: it.product_title,
        variantName: it.variant_name,
        productImage: it.product_image,
        unitPrice: it.unit_price,
        quantity: it.quantity
      })),
      successUrl: defaultSuccessUrl,
      cancelUrl: defaultCancelUrl,
      metadata: {
        orderId: order.id,
        orderNumber: order.order_number,
        userId: order.user_id || 'guest'
      }
    });

    // Record or update pending payment record in PostgreSQL
    const existingPayments = await PaymentEntity.findByOrderId(order.id);
    let paymentRecord;

    if (existingPayments.length > 0 && existingPayments[0].status === 'PENDING') {
      paymentRecord = await PaymentEntity.updateStatus(existingPayments[0].id, {
        status: 'PENDING',
        providerPaymentId: session.sessionId
      });
    } else {
      paymentRecord = await PaymentEntity.createPayment({
        orderId: order.id,
        provider: 'STRIPE',
        providerPaymentId: session.sessionId,
        amount: parseFloat(order.total),
        currency: order.currency || 'USD',
        status: 'PENDING',
        metadata: { sessionId: session.sessionId }
      });
    }

    return {
      sessionId: session.sessionId,
      checkoutUrl: session.checkoutUrl,
      clientSecret: session.clientSecret,
      payment: paymentRecord,
      order
    };
  }

  /**
   * Process Verified Webhook Event with Idempotency and ACID Transactions
   */
  async handleWebhookEvent(event) {
    if (!event || !event.type) {
      throw new BadRequestError('Invalid webhook event structure.');
    }

    logger.info(`[PaymentService]: Processing webhook event: ${event.type}`);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object;
          const sessionId = session.id;
          const orderId = session.client_reference_id || session.metadata?.orderId;
          const paymentIntentId = session.payment_intent;

          // 1. Locate payment record
          let payment = await PaymentEntity.findByProviderPaymentId(sessionId, client);
          if (!payment && orderId) {
            const payments = await PaymentEntity.findByOrderId(orderId, client);
            payment = payments[0] || null;
          }

          // Idempotency check: If already marked PAID, commit & return safely
          if (payment && payment.status === 'PAID') {
            logger.info(`[PaymentService]: Webhook idempotency guard: Payment ${payment.id} already marked PAID.`);
            await client.query('COMMIT');
            return { status: 'already_processed', paymentId: payment.id };
          }

          // 2. Mark Payment as PAID
          if (payment) {
            await client.query(
              `UPDATE payments 
               SET status = 'PAID', 
                   provider_payment_id = $1, 
                   paid_at = CURRENT_TIMESTAMP, 
                   updated_at = CURRENT_TIMESTAMP 
               WHERE id = $2`,
              [sessionId, payment.id]
            );
          }

          // 3. Mark Order as CONFIRMED & payment_status = PAID
          const targetOrderId = orderId || payment?.order_id;
          if (targetOrderId) {
            await client.query(
              `UPDATE orders 
               SET status = 'CONFIRMED', 
                   payment_status = 'PAID', 
                   updated_at = CURRENT_TIMESTAMP 
               WHERE id = $1`,
              [targetOrderId]
            );
          }

          await client.query('COMMIT');
          logger.info(`[PaymentService]: Order ${targetOrderId} confirmed and marked PAID via webhook.`);
          return { status: 'success', orderId: targetOrderId, event: event.type };
        }

        case 'payment_intent.succeeded': {
          const intent = event.data.object;
          const intentId = intent.id;
          const orderId = intent.metadata?.orderId;

          let payment = await PaymentEntity.findByProviderPaymentId(intentId, client);
          if (payment && payment.status === 'PAID') {
            await client.query('COMMIT');
            return { status: 'already_processed', paymentId: payment.id };
          }

          if (payment) {
            await client.query(
              `UPDATE payments SET status = 'PAID', paid_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
              [payment.id]
            );
          }

          if (orderId) {
            await client.query(
              `UPDATE orders SET status = 'CONFIRMED', payment_status = 'PAID', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
              [orderId]
            );
          }

          await client.query('COMMIT');
          return { status: 'success', orderId, event: event.type };
        }

        case 'payment_intent.payment_failed': {
          const intent = event.data.object;
          const intentId = intent.id;
          const orderId = intent.metadata?.orderId;
          const failureMessage = intent.last_payment_error?.message || 'Payment intent failed';

          logger.warn(`[PaymentService]: Payment failed for intent ${intentId}: ${failureMessage}`);

          // Mark payment failed
          await client.query(
            `UPDATE payments 
             SET status = 'FAILED', failure_reason = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE provider_payment_id = $2 OR order_id = $3`,
            [failureMessage, intentId, orderId]
          );

          if (orderId) {
            await client.query(
              `UPDATE orders SET payment_status = 'FAILED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
              [orderId]
            );

            // Restore reserved inventory for failed payment
            const itemsRes = await client.query('SELECT variant_sku, quantity FROM order_items WHERE order_id = $1', [orderId]);
            for (const it of itemsRes.rows) {
              await client.query(
                `UPDATE inventory 
                 SET quantity_available = quantity_available + $1, updated_at = CURRENT_TIMESTAMP 
                 WHERE sku = $2`,
                [it.quantity, it.variant_sku]
              );
            }
          }

          await client.query('COMMIT');
          return { status: 'failed_handled', orderId, reason: failureMessage };
        }

        default:
          await client.query('COMMIT');
          logger.info(`[PaymentService]: Unhandled webhook event type: ${event.type}`);
          return { status: 'ignored', type: event.type };
      }
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error(`[PaymentService]: Webhook processing transaction failed: ${error.message}`);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Verify Checkout Session Status on Return URL
   */
  async verifySession(sessionId) {
    if (!sessionId) {
      throw new BadRequestError('Session ID is required.');
    }

    // 1. First check PostgreSQL payment ledger
    let payment = await PaymentEntity.findByProviderPaymentId(sessionId);
    let order = null;

    if (payment) {
      order = await OrderEntity.findById(payment.order_id);
      const items = await OrderItemEntity.findByOrderId(payment.order_id);
      
      // If already paid in PostgreSQL, return immediate confirmation
      if (payment.status === 'PAID') {
        return {
          isPaid: true,
          status: 'PAID',
          order: { ...order, items },
          payment
        };
      }
    }

    // 2. Query Stripe directly to verify if webhook is still in transit
    try {
      const providerSession = await this.provider.retrievePayment(sessionId);
      const isPaid = providerSession.payment_status === 'paid' || providerSession.status === 'complete';

      if (isPaid && payment) {
        // Synchronize payment and order in PostgreSQL
        await pool.query(
          `UPDATE payments SET status = 'PAID', paid_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
          [payment.id]
        );
        await pool.query(
          `UPDATE orders SET status = 'CONFIRMED', payment_status = 'PAID', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
          [payment.order_id]
        );
        order = await OrderEntity.findById(payment.order_id);
        const items = await OrderItemEntity.findByOrderId(payment.order_id);

        return {
          isPaid: true,
          status: 'PAID',
          order: { ...order, items },
          payment: { ...payment, status: 'PAID' }
        };
      }

      return {
        isPaid: false,
        status: payment ? payment.status : 'PENDING',
        order,
        payment
      };
    } catch (e) {
      logger.warn(`[PaymentService]: Direct verification failed for ${sessionId}: ${e.message}`);
      return {
        isPaid: false,
        status: payment ? payment.status : 'PENDING',
        order,
        payment
      };
    }
  }
}

module.exports = new PaymentService();
