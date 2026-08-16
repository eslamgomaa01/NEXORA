/**
 * Standardized API Response Helper
 * Enforces predictable JSON structure across all endpoints
 */
class ApiResponse {
  /**
   * Successful Response
   * @param {Object} res - Express response object
   * @param {*} data - Response payload
   * @param {string} message - Human-readable success message
   * @param {number} statusCode - HTTP status code (default: 200)
   * @param {Object} meta - Optional pagination / metadata
   */
  static success(res, data = {}, message = 'Operation successful', statusCode = 200, meta = null) {
    const payload = {
      success: true,
      message,
      data
    };

    if (meta) {
      payload.meta = meta;
    }

    return res.status(statusCode).json(payload);
  }

  /**
   * Created Response (HTTP 201)
   */
  static created(res, data = {}, message = 'Resource created successfully') {
    return this.success(res, data, message, 201);
  }

  /**
   * Error Response Formatter
   * @param {Object} res - Express response object
   * @param {string} message - Error explanation
   * @param {string} errorCode - Machine-readable error code
   * @param {number} statusCode - HTTP status code (default: 500)
   * @param {*} details - Additional validation or error context
   */
  static error(res, message = 'An unexpected error occurred', errorCode = 'INTERNAL_SERVER_ERROR', statusCode = 500, details = null) {
    const payload = {
      success: false,
      message,
      errorCode
    };

    if (details) {
      payload.details = details;
    }

    return res.status(statusCode).json(payload);
  }
}

module.exports = ApiResponse;
