const express = require('express');
const cors = require('cors');
const helmetConfig = require('./security/helmet');
const corsOptions = require('./config/cors');
const cookieParser = require('cookie-parser');
const requestLogger = require('./middleware/logger.middleware');
const sanitizeInput = require('./middleware/sanitize.middleware');
const { apiLimiter } = require('./middleware/rateLimiter.middleware');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const routes = require('./routes');
const ApiResponse = require('./utils/apiResponse');

const app = express();

// 1. Security Headers via Helmet
app.use(helmetConfig);

// 2. CORS Policy
app.use(cors(corsOptions));

// 3. HTTP Request Logging
app.use(requestLogger);

// 3.5. Raw Body Handling for Stripe Webhook Cryptographic Signature Verification
app.use('/api/v1/payments/stripe/webhook', express.raw({ type: 'application/json' }));

// 4. Request Body & Cookie Parsing (with bounded payload limits)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 5. Input Sanitization (XSS & NoSQL Operator Filter)
app.use(sanitizeInput);

// 6. Static Uploads File Serving (Cross-Origin Resource Policy Enabled)
const path = require('path');
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(path.resolve(__dirname, '../public/uploads'), {
    maxAge: '7d',
    immutable: true
  })
);

// 7. Global API Rate Limiting
app.use('/api', apiLimiter);

// 8. Base API Route v1
app.use('/api/v1', routes);

// 8. Root Route Info
app.get('/', (req, res) => {
  return ApiResponse.success(res, {
    name: 'AuraCommerce Enterprise REST API',
    version: 'v1',
    documentation: '/docs',
    healthCheck: '/api/v1/health'
  }, 'AuraCommerce Enterprise API is running.');
});

// 9. 404 Not Found Handler
app.use(notFoundHandler);

// 10. Centralized Error Handler
app.use(errorHandler);

module.exports = app;
