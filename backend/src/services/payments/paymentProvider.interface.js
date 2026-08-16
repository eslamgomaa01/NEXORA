/**
 * Payment Provider Abstract Interface
 * Base contract for payment gateways (Stripe, Paymob, PayPal, etc.)
 */
class PaymentProvider {
  /**
   * Create a payment checkout session or intent
   * @param {Object} params
   * @param {string} params.orderId
   * @param {string} params.orderNumber
   * @param {number} params.amount
   * @param {string} params.currency
   * @param {string} params.customerEmail
   * @param {Array} params.items
   * @param {string} params.successUrl
   * @param {string} params.cancelUrl
   * @param {Object} params.metadata
   * @returns {Promise<{ sessionId: string, paymentIntentId?: string, checkoutUrl: string, clientSecret?: string }>}
   */
  async createPaymentSession(params) {
    throw new Error('createPaymentSession() must be implemented by payment provider.');
  }

  /**
   * Verify and construct incoming webhook event
   * @param {Buffer|string} rawBody
   * @param {string} signature
   * @param {string} webhookSecret
   * @returns {Object} Parsed and verified event
   */
  constructWebhookEvent(rawBody, signature, webhookSecret) {
    throw new Error('constructWebhookEvent() must be implemented by payment provider.');
  }

  /**
   * Retrieve payment session / payment intent status from provider
   * @param {string} providerPaymentId
   * @returns {Promise<Object>}
   */
  async retrievePayment(providerPaymentId) {
    throw new Error('retrievePayment() must be implemented by payment provider.');
  }

  /**
   * Refund payment
   * @param {string} providerPaymentId
   * @param {number} [amount]
   * @returns {Promise<Object>}
   */
  async refundPayment(providerPaymentId, amount) {
    throw new Error('refundPayment() must be implemented by payment provider.');
  }
}

module.exports = PaymentProvider;
