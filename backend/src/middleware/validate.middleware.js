const ApiResponse = require('../utils/apiResponse');

/**
 * Zod Schema Validation Middleware
 * Validates req.body, req.query, or req.params against a Zod schema
 * @param {import('zod').ZodSchema} schema
 * @param {'body' | 'query' | 'params'} source
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const dataToValidate = req[source];
      const parsed = schema.parse(dataToValidate);
      req[source] = parsed; // Replace with sanitized/coerced data
      next();
    } catch (error) {
      if (error.errors) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }));

        return ApiResponse.error(
          res,
          'Validation failed: Please check provided input values.',
          'VALIDATION_ERROR',
          422,
          formattedErrors
        );
      }

      return ApiResponse.error(
        res,
        'Invalid request data format.',
        'INVALID_REQUEST_DATA',
        400
      );
    }
  };
};

module.exports = validate;
