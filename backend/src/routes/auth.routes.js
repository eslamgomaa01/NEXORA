const express = require('express');
const { 
  authLimiter, 
  registerLimiter, 
  passwordResetLimiter 
} = require('../middleware/rateLimiter.middleware');
const validate = require('../middleware/validate.middleware');
const { 
  registerSchema, 
  loginSchema, 
  verifyEmailSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema, 
  changePasswordSchema 
} = require('../validators/auth.validator');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const AuthController = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new customer account (PostgreSQL User SSoT)
 * @access  Public (Rate-limited: 5 / hr)
 */
router.post(
  '/register',
  registerLimiter,
  validate(registerSchema),
  AuthController.register
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate credentials, issue memory access token + HttpOnly refresh cookie
 * @access  Public (Rate-limited: 10 / 15m)
 */
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  AuthController.login
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Rotate HttpOnly refresh token & issue new access token
 * @access  Public
 */
router.post(
  '/refresh',
  AuthController.refresh
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Revoke refresh session & clear HttpOnly auth cookie
 * @access  Public / Authenticated
 */
router.post(
  '/logout',
  optionalAuth,
  AuthController.logout
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current authenticated user profile
 * @access  Private (JWT)
 */
router.get(
  '/me',
  authenticate,
  AuthController.me
);

/**
 * @route   POST /api/v1/auth/verify-email
 * @desc    Verify customer email address via single-use token
 * @access  Public
 */
router.post(
  '/verify-email',
  validate(verifyEmailSchema),
  AuthController.verifyEmail
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request single-use password reset token (Enum-safe)
 * @access  Public (Rate-limited: 5 / hr)
 */
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  AuthController.forgotPassword
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset account password with valid single-use token
 * @access  Public
 */
router.post(
  '/reset-password',
  passwordResetLimiter,
  validate(resetPasswordSchema),
  AuthController.resetPassword
);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password for authenticated user (verifies current password)
 * @access  Private (JWT)
 */
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  AuthController.changePassword
);

module.exports = router;
