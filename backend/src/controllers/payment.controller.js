const paymentService = require('../services/payments/payment.service');
const StripePaymentProvider = require('../services/payments/stripe.provider');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

const stripeProvider = new StripePaymentProvider();

/**
 * Payments & Stripe Webhook Controller
 */
class PaymentController {
  /**
   * Create Checkout Session for an existing order
   */
  static async createCheckoutSession(req, res, next) {
    try {
      const { orderId, successUrl, cancelUrl } = req.body;
      const customerEmail = req.user?.email || req.body.customerEmail || null;

      const result = await paymentService.createPaymentSession({
        orderId,
        successUrl,
        cancelUrl,
        customerEmail
      });

      return ApiResponse.success(res, result, 'Payment session initialized.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle incoming Stripe Webhook with HMAC-SHA256 signature verification
   */
  static async handleStripeWebhook(req, res, next) {
    try {
      const signature = req.headers['stripe-signature'];
      const rawBody = req.body;

      let event;
      try {
        event = stripeProvider.constructWebhookEvent(rawBody, signature);
      } catch (err) {
        logger.error(`[PaymentController]: Stripe webhook signature verification failed: ${err.message}`);
        return res.status(400).json({ error: `Webhook Signature Verification Error: ${err.message}` });
      }

      logger.info(`[PaymentController]: Received webhook event payload: ${JSON.stringify(event)}`);

      const result = await paymentService.handleWebhookEvent(event);
      return res.status(200).json({ received: true, ...result });
    } catch (error) {
      logger.error(`[PaymentController]: Webhook handler exception: ${error.message} - Stack: ${error.stack}`);
      return res.status(500).json({ error: `Internal webhook handling failure: ${error.message}` });
    }
  }

  /**
   * Verify Session Status (for Return URL poll/confirm)
   */
  static async verifySession(req, res, next) {
    try {
      const { sessionId } = req.params;
      const result = await paymentService.verifySession(sessionId);
      return ApiResponse.success(res, result, 'Payment session verification complete.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PaymentController;
