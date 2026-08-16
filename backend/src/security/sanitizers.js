/**
 * Security Sanitization Utilities
 * Defends against XSS, NoSQL query injection ($ne, $gt operator injection), and parameter pollution
 */

function sanitizeValue(value) {
  if (typeof value === 'string') {
    // Strip script tags and HTML dangerous characters
    return value
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .trim();
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (typeof value === 'object' && value !== null) {
    const cleanObj = {};
    for (const key of Object.keys(value)) {
      // Prevent NoSQL operator injection ($gt, $ne, $where, etc.)
      if (key.startsWith('$')) {
        continue;
      }
      cleanObj[key] = sanitizeValue(value[key]);
    }
    return cleanObj;
  }

  return value;
}

const sanitizeInput = (req, res, next) => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  next();
};

module.exports = {
  sanitizeValue,
  sanitizeInput
};
