const TokenService = require('../services/token.service');
const { UserEntity } = require('../models/postgres');
const { UnauthorizedError, ForbiddenError } = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

/**
 * Authentication Middleware
 * Extracts Bearer token from Authorization header, verifies signature,
 * and validates user status against PostgreSQL SSoT.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access denied: Authentication token required.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedError('Access denied: Malformed Bearer token.');
    }

    let decoded;
    try {
      decoded = TokenService.verifyAccessToken(token);
    } catch (jwtErr) {
      if (jwtErr.name === 'TokenExpiredError') {
        return ApiResponse.error(res, 'Authentication token expired. Please refresh your session.', 'TOKEN_EXPIRED', 401);
      }
      return ApiResponse.error(res, 'Invalid authentication token signature.', 'INVALID_TOKEN', 401);
    }

    // Verify user existence and active status in PostgreSQL
    const user = await UserEntity.findById(decoded.id);
    if (!user) {
      return ApiResponse.error(res, 'Authenticated user account no longer exists.', 'USER_NOT_FOUND', 401);
    }

    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      return ApiResponse.error(res, 'Account is suspended or deactivated. Please contact customer support.', 'ACCOUNT_SUSPENDED', 403);
    }

    if (user.status === 'LOCKED' && user.locked_until && new Date(user.locked_until) > new Date()) {
      return ApiResponse.error(res, 'Account is temporarily locked due to security policy.', 'ACCOUNT_LOCKED', 403);
    }

    // Attach safe user identity to request object
    req.user = {
      id: user.id,
      publicId: user.public_id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      avatarUrl: user.avatar_url,
      emailVerified: user.email_verified
    };

    next();
  } catch (error) {
    if (error.statusCode) {
      return ApiResponse.error(res, error.message, error.errorCode, error.statusCode);
    }
    return ApiResponse.error(res, error.message || 'Authentication failed', 'UNAUTHORIZED', 401);
  }
};

/**
 * Optional Authentication Middleware
 * If valid Bearer token provided, attaches user; otherwise allows request as guest.
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = TokenService.verifyAccessToken(token);
    const user = await UserEntity.findById(decoded.id);
    if (user && user.status === 'ACTIVE') {
      req.user = {
        id: user.id,
        publicId: user.public_id,
        email: user.email,
        role: user.role
      };
    } else {
      req.user = null;
    }
  } catch (e) {
    req.user = null;
  }
  next();
};

module.exports = {
  authenticate,
  optionalAuth
};
