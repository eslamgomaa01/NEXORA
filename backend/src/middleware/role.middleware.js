const ApiResponse = require('../utils/apiResponse');

/**
 * Role-Based Access Control (RBAC) Authorization Middleware
 * Enforces canonical uppercase role boundaries: 'CUSTOMER', 'SUPPORT', 'MANAGER', 'ADMIN'
 * @param  {...string} allowedRoles - Array of allowed canonical role strings
 */
const authorizeRoles = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(
        res,
        'Authentication required before authorization check.',
        'UNAUTHORIZED',
        401
      );
    }

    const userRole = (req.user.role || '').toUpperCase();

    if (!normalizedAllowed.includes(userRole)) {
      return ApiResponse.error(
        res,
        `Access denied: Required role (${normalizedAllowed.join(' or ')}) not granted for role '${userRole}'.`,
        'FORBIDDEN',
        403
      );
    }

    next();
  };
};

authorizeRoles.authorizeRoles = authorizeRoles;

module.exports = authorizeRoles;
