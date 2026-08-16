const logger = require('../utils/logger');
const config = require('../config/env');
const ApiResponse = require('../utils/apiResponse');

/**
 * Centralized Error Handling Middleware
 * Guarantees standard error format and prevents secret / stack trace exposure in production.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  let details = err.details || null;

  // Log error with request context
  logger.error(`[${req.method} ${req.originalUrl}] Error: ${message} (Status: ${statusCode}, Code: ${errorCode})`);
  if (!config.isProduction && err.stack) {
    logger.debug(err.stack);
  }

  // Handle specific database errors
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ID format for resource: ${err.value}`;
    errorCode = 'INVALID_ID_FORMAT';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate key error: A resource with this unique value already exists.';
    errorCode = 'DUPLICATE_RESOURCE';
  } else if (err.name === 'ValidationError' && !err.isOperational) {
    statusCode = 422;
    message = 'Validation error occurred on database operation';
    errorCode = 'DB_VALIDATION_ERROR';
  }

  // Format standard response
  const responsePayload = {
    success: false,
    message,
    errorCode
  };

  if (details) {
    responsePayload.details = details;
  }

  // Include stack trace only in development
  if (config.isDevelopment && err.stack) {
    responsePayload.stack = err.stack;
  }

  return res.status(statusCode).json(responsePayload);
};

/**
 * 404 Not Found Route Middleware
 */
const notFoundHandler = (req, res, next) => {
  return ApiResponse.error(
    res,
    `Route not found: ${req.method} ${req.originalUrl}`,
    'ROUTE_NOT_FOUND',
    404
  );
};

module.exports = {
  errorHandler,
  notFoundHandler
};
