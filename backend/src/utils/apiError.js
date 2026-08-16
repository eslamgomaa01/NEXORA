/**
 * Custom Application Error Hierarchy
 * Provides structured operational error handling across all backend layers
 */

class ApiError extends Error {
  constructor(message = 'Internal Server Error', statusCode = 500, errorCode = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends ApiError {
  constructor(message = 'Bad Request', details = null, errorCode = 'BAD_REQUEST') {
    super(message, 400, errorCode, details);
  }
}

class ValidationError extends ApiError {
  constructor(details = null, message = 'Input validation failed') {
    super(message, 422, 'VALIDATION_ERROR', details);
  }
}

class UnauthorizedError extends ApiError {
  constructor(message = 'Authentication required', errorCode = 'UNAUTHORIZED') {
    super(message, 401, errorCode);
  }
}

class ForbiddenError extends ApiError {
  constructor(message = 'You do not have permission to perform this action', errorCode = 'FORBIDDEN') {
    super(message, 403, errorCode);
  }
}

class NotFoundError extends ApiError {
  constructor(message = 'Resource not found', errorCode = 'NOT_FOUND') {
    super(message, 404, errorCode);
  }
}

class ConflictError extends ApiError {
  constructor(message = 'Resource conflict occurred', errorCode = 'CONFLICT') {
    super(message, 409, errorCode);
  }
}

class RateLimitError extends ApiError {
  constructor(message = 'Too many requests, please try again later', errorCode = 'RATE_LIMIT_EXCEEDED') {
    super(message, 429, errorCode);
  }
}

class DatabaseError extends ApiError {
  constructor(message = 'Database operation failed', details = null) {
    super(message, 500, 'DATABASE_ERROR', details);
  }
}

module.exports = {
  ApiError,
  BadRequestError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  DatabaseError
};
