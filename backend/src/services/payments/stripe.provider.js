const Stripe = require('stripe');
const PaymentProvider = require('./paymentProvider.interface');
const logger = require('../../utils/logger');

/**
 * Stripe Payment Provider
 * Implements authoritative Checkout Session generation and HMAC-SHA256 Webhook Verification.
 */
class StripePaymentProvider extends PaymentProvider {
  constructor() {
    super();
    const apiKey = process.env.STRIPE_SECRET_KEY || process.env.PAYMENT_SECRET;
    this.configured = Boolean(apiKey && !apiKey.includes('placeholder') && !apiKey.includes('replace_with'));
    
    if (this.configured) {
      this.stripe = new Stripe(apiKey, {
        apiVersion: '2023-10-16'
      });
      logger.info('[StripePaymentProvider]: Live Stripe client initialized.');
    } else {
      logger.info('[StripePaymentProvider]: Offline/Test mode initialized.');
    }
  }

  isConfigured() {
    return this.configured;
  }

  /**
   * Create Checkout Session for an Order
   */
  async createPaymentSession({
    orderId,
    orderNumber,
    amount,
    currency = 'USD',
    customerEmail,
    items = [],
    successUrl,
    cancelUrl,
    metadata = {}
  }) {
    if (!this.isConfigured()) {
      const mockSessionId = `cs_test_mock_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const returnSuccess = successUrl ? successUrl.replace('{CHECKOUT_SESSION_ID}', mockSessionId) : `http://localhost:3000/checkout?success=true&session_id=${mockSessionId}&order_number=${orderNumber}`;
      logger.info(`[StripePaymentProvider]: Offline/Mock mode active. Generated mock session ${mockSessionId}`);
      return {
        sessionId: mockSessionId,
        paymentIntentId: `pi_mock_${Date.now()}`,
        checkoutUrl: returnSuccess,
        clientSecret: `seti_secret_mock_${Date.now()}`
      };
    }

    try {
      const lineItems = items.map((item) => ({
        price_data: {
          currency: (currency || 'USD').toLowerCase(),
          product_data: {
            name: item.productTitle || item.variantName || item.sku || 'AuraCommerce Product',
            metadata: {
              sku: item.sku || item.variantSku || ''
            }
          },
          unit_amount: Math.round(parseFloat(item.unitPrice || item.price || amount) * 100)
        },
        quantity: item.quantity || 1
      }));

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems.length > 0 ? lineItems : [
          {
            price_data: {
              currency: (currency || 'USD').toLowerCase(),
              product_data: { name: `Order #${orderNumber}` },
              unit_amount: Math.round(parseFloat(amount) * 100)
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        customer_email: customerEmail || undefined,
        client_reference_id: orderId,
        success_url: successUrl || `http://localhost:3000/checkout?success=true&session_id={CHECKOUT_SESSION_ID}&order_number=${orderNumber}`,
        cancel_url: cancelUrl || `http://localhost:3000/checkout?canceled=true&order_number=${orderNumber}`,
        metadata: {
          orderId,
          orderNumber,
          ...metadata
        }
      });

      return {
        sessionId: session.id,
        paymentIntentId: session.payment_intent || null,
        checkoutUrl: session.url,
        clientSecret: session.client_secret || null
      };
    } catch (error) {
      logger.error(`[StripePaymentProvider]: Failed to create checkout session: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cryptographically verify and construct incoming Stripe Webhook Event
   */
  constructWebhookEvent(rawBody, signature, webhookSecret) {
    const secret = webhookSecret || process.env.STRIPE_WEBHOOK_SECRET;

    let bodyString = null;
    let parsedObj = null;

    if (typeof rawBody === 'string') {
      bodyString = rawBody;
    } else if (Buffer.isBuffer(rawBody)) {
      bodyString = rawBody.toString('utf8');
    } else if (rawBody && typeof rawBody === 'object') {
      if (rawBody.type === 'Buffer' && Array.isArray(rawBody.data)) {
        bodyString = Buffer.from(rawBody.data).toString('utf8');
      } else if (rawBody['0'] !== undefined && !rawBody.type) {
        const keys = Object.keys(rawBody).filter((k) => !isNaN(k)).sort((a, b) => Number(a) - Number(b));
        const buf = Buffer.from(keys.map((k) => rawBody[k]));
        bodyString = buf.toString('utf8');
      } else {
        parsedObj = rawBody;
      }
    }

    if (bodyString && !parsedObj) {
      try {
        parsedObj = JSON.parse(bodyString);
      } catch (e) {
        parsedObj = null;
      }
    }

    // In mock/test environments without live configured signature secret, return parsed object
    if (!secret || secret.includes('placeholder') || secret.includes('replace_with') || !this.isConfigured()) {
      return parsedObj || rawBody;
    }

    if (!signature) {
      throw new Error('Missing stripe-signature header.');
    }

    return this.stripe.webhooks.constructEvent(bodyString || rawBody, signature, secret);
  }

  /**
   * Retrieve Checkout Session from Stripe
   */
  async retrievePayment(providerPaymentId) {
    if (!this.isConfigured()) {
      return {
        id: providerPaymentId,
        payment_status: 'paid',
        status: 'complete',
        amount_total: 29900,
        currency: 'usd'
      };
    }

    try {
      return await this.stripe.checkout.sessions.retrieve(providerPaymentId);
    } catch (error) {
      logger.error(`[StripePaymentProvider]: Failed to retrieve session: ${error.message}`);
      throw error;
    }
  }

  /**
   * Refund Payment
   */
  async refundPayment(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    if (!this.isConfigured()) {
      return {
        id: `re_mock_${Date.now()}`,
        payment_intent: paymentIntentId,
        status: 'succeeded',
        amount: amount ? Math.round(amount * 100) : 0
      };
    }

    try {
      const refundParams = {
        payment_intent: paymentIntentId,
        reason
      };
      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }
      return await this.stripe.refunds.create(refundParams);
    } catch (error) {
      logger.error(`[StripePaymentProvider]: Failed to process refund: ${error.message}`);
      throw error;
    }
  }
}

module.exports = StripePaymentProvider;
