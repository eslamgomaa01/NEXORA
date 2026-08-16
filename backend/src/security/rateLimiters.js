const rateLimit = require('express-rate-limit');
const config = require('../config/env');
const ApiResponse = require('../utils/apiResponse');

const isDev = config.isDevelopment;

/**
 * Global API Rate Limiter
 */
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: isDev ? 2000 : config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      'Too many requests from this IP. Please wait before retrying.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

/**
 * Strict Auth Rate Limiter (Login)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 500 : config.rateLimit.authMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      'Too many login attempts from this IP. Please wait 15 minutes before retrying.',
      'AUTH_RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

/**
 * Strict Registration Rate Limiter
 */
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isDev ? 500 : config.rateLimit.registerMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      'Too many account creation attempts. Please wait 1 hour before retrying.',
      'REGISTER_RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

/**
 * Password Reset Rate Limiter
 */
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isDev ? 500 : config.rateLimit.resetMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      'Too many password reset requests. Please wait 1 hour before retrying.',
      'RESET_RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

module.exports = {
  apiLimiter,
  authLimiter,
  registerLimiter,
  passwordResetLimiter
};
