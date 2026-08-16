const express = require('express');
const PaymentController = require('../controllers/payment.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @route   POST /api/v1/payments/checkout-session
 * @desc    Generate Stripe Checkout Session for order
 * @access  Public / Authenticated
 */
router.post('/checkout-session', optionalAuth, PaymentController.createCheckoutSession);

/**
 * @route   POST /api/v1/payments/stripe/webhook
 * @desc    Stripe signed webhook endpoint
 * @access  Public (Signature verified)
 */
router.post('/stripe/webhook', PaymentController.handleStripeWebhook);

/**
 * @route   GET /api/v1/payments/verify-session/:sessionId
 * @desc    Verify Stripe session status on return
 * @access  Public
 */
router.get('/verify-session/:sessionId', PaymentController.verifySession);

module.exports = router;
