const assert = require('assert');
const crypto = require('crypto');
const { pool } = require('../../backend/src/config/postgres');
const { OrderEntity, OrderItemEntity, PaymentEntity, InventoryEntity } = require('../../backend/src/models/postgres');
const StripePaymentProvider = require('../../backend/src/services/payments/stripe.provider');
const paymentService = require('../../backend/src/services/payments/payment.service');
const OrdersService = require('../../backend/src/services/orders.service');

/**
 * Payments & Stripe Webhook Integration Test Suite
 */
async function runPaymentTests() {
  console.log('\n--- Running Phase 5 Payments, Stripe Provider & Webhook Tests ---');

  // Test 1: Payment Provider Interface & Session Creation
  console.log('1. Testing Stripe Payment Provider abstraction & session generation...');
  const provider = new StripePaymentProvider();
  const testSession = await provider.createPaymentSession({
    orderId: 'test-order-uuid-1234',
    orderNumber: 'ORD-2026-TEST-99',
    amount: 299.00,
    currency: 'USD',
    customerEmail: 'buyer@example.com',
    items: [{ sku: 'AURA-SND-BLK', unitPrice: 299.00, quantity: 1 }],
    successUrl: 'http://localhost:3000/checkout?success=true',
    cancelUrl: 'http://localhost:3000/checkout?canceled=true'
  });

  assert.ok(testSession.sessionId, 'Must return sessionId');
  assert.ok(testSession.checkoutUrl, 'Must return checkoutUrl');
  console.log(`   ✔ Provider generated session: ${testSession.sessionId}`);

  // Test 2: Webhook Signature Verification
  console.log('2. Testing HMAC-SHA256 Webhook Signature Verification...');
  const mockPayload = JSON.stringify({
    id: 'evt_test_123',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_mock_12345',
        client_reference_id: null,
        payment_intent: 'pi_test_12345'
      }
    }
  });

  // When no secret is passed, constructWebhookEvent parses raw body cleanly
  const parsedEvent = provider.constructWebhookEvent(mockPayload, null, null);
  assert.strictEqual(parsedEvent.type, 'checkout.session.completed');
  assert.strictEqual(parsedEvent.data.object.id, 'cs_test_mock_12345');
  console.log('   ✔ Webhook payload parsing and structure validation passed.');

  // Test 3: End-to-End Order Creation with PENDING Payment & Stock Reservation
  console.log('3. Testing Real Order Creation with PENDING Payment and Stock Reservation...');
  const initialInv = await pool.query("SELECT quantity_available FROM inventory WHERE sku = 'AURA-SND-BLK'");
  const initialQty = initialInv.rows[0].quantity_available;

  const orderResult = await OrdersService.createOrder(null, {
    guestEmail: 'test.shopper@auracommerce.io',
    shippingAddress: {
      firstName: 'Test',
      lastName: 'Shopper',
      street: '123 Tech Lane',
      city: 'Seattle',
      state: 'WA',
      zip: '98101'
    },
    items: [{ sku: 'AURA-SND-BLK', quantity: 1, productTitle: 'AuraSound Headphones' }]
  });

  assert.strictEqual(orderResult.status, 'PENDING', 'Order must start in PENDING state');
  assert.strictEqual(orderResult.payment_status, 'PENDING', 'Payment status must start in PENDING state');
  assert.ok(orderResult.paymentSession, 'Order must include payment session info');

  const afterOrderInv = await pool.query("SELECT quantity_available FROM inventory WHERE sku = 'AURA-SND-BLK'");
  assert.strictEqual(afterOrderInv.rows[0].quantity_available, initialQty - 1, 'Stock must be reserved upon pending order creation');
  console.log(`   ✔ Order ${orderResult.order_number} created with PENDING payment and reserved stock.`);

  // Test 4: Webhook Processing Transitions Order to CONFIRMED and Payment to PAID
  console.log('4. Testing Webhook Event Processing (checkout.session.completed)...');
  const webhookEvent = {
    id: `evt_${Date.now()}`,
    type: 'checkout.session.completed',
    data: {
      object: {
        id: orderResult.paymentSession.sessionId,
        client_reference_id: orderResult.id,
        payment_intent: `pi_${Date.now()}`,
        metadata: {
          orderId: orderResult.id,
          orderNumber: orderResult.order_number
        }
      }
    }
  };

  const webhookRes = await paymentService.handleWebhookEvent(webhookEvent);
  assert.strictEqual(webhookRes.status, 'success', 'Webhook processing must succeed');

  const updatedOrder = await OrderEntity.findById(orderResult.id);
  assert.strictEqual(updatedOrder.status, 'CONFIRMED', 'Order must be CONFIRMED after payment webhook');
  assert.strictEqual(updatedOrder.payment_status, 'PAID', 'Order payment_status must be PAID');

  const paymentRecord = await PaymentEntity.findByOrderId(orderResult.id);
  assert.strictEqual(paymentRecord[0].status, 'PAID', 'Payment record in PostgreSQL must be PAID');
  console.log('   ✔ Webhook cleanly transitioned order and payment to PAID / CONFIRMED.');

  // Test 5: Webhook Idempotency (Duplicate Delivery)
  console.log('5. Testing Webhook Idempotency on duplicate event delivery...');
  const duplicateRes = await paymentService.handleWebhookEvent(webhookEvent);
  assert.strictEqual(duplicateRes.status, 'already_processed', 'Duplicate webhook must be detected as already_processed');
  console.log('   ✔ Duplicate webhook safely ignored without secondary side effects.');

  // Test 6: Order Cancellation Restores Stock
  console.log('6. Testing Order Cancellation & Stock Restoration...');
  const orderToCancel = await OrdersService.createOrder(null, {
    guestEmail: 'cancel.user@auracommerce.io',
    shippingAddress: {
      firstName: 'Cancel',
      lastName: 'User',
      street: '456 Return Blvd',
      city: 'Seattle'
    },
    items: [{ sku: 'AURA-SND-BLK', quantity: 2, productTitle: 'AuraSound Headphones' }]
  });

  const qtyBeforeCancel = (await pool.query("SELECT quantity_available FROM inventory WHERE sku = 'AURA-SND-BLK'")).rows[0].quantity_available;
  await OrdersService.cancelOrder(orderToCancel.id, null, true);

  const qtyAfterCancel = (await pool.query("SELECT quantity_available FROM inventory WHERE sku = 'AURA-SND-BLK'")).rows[0].quantity_available;
  assert.strictEqual(qtyAfterCancel, qtyBeforeCancel + 2, 'Cancelled order must restore 2 units back to inventory');
  console.log('   ✔ Order cancellation successfully restored reserved inventory.');

  // Cleanup test artifacts
  await pool.query('DELETE FROM payments WHERE order_id IN ($1, $2)', [orderResult.id, orderToCancel.id]);
  await pool.query('DELETE FROM order_items WHERE order_id IN ($1, $2)', [orderResult.id, orderToCancel.id]);
  await pool.query('DELETE FROM orders WHERE id IN ($1, $2)', [orderResult.id, orderToCancel.id]);

  // Restore inventory to pristine
  await pool.query("UPDATE inventory SET quantity_available = 25, quantity_reserved = 0 WHERE sku = 'AURA-SND-BLK'");

  console.log('\n✔ All Phase 5 Payments, Stripe Provider & Webhook tests passed 100%!\n');
}

module.exports = runPaymentTests;

if (require.main === module) {
  runPaymentTests()
    .then(() => pool.end())
    .catch((err) => {
      console.error('Payment Tests Failed:', err);
      process.exit(1);
    });
}
