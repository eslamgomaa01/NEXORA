const { apiLimiter, authLimiter, registerLimiter, passwordResetLimiter } = require('../security/rateLimiters');

module.exports = {
  apiLimiter,
  authLimiter,
  registerLimiter,
  passwordResetLimiter
};
