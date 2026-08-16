const AuthService = require('../services/auth.service');
const TokenService = require('../services/token.service');
const ApiResponse = require('../utils/apiResponse');
const config = require('../config/env');

/**
 * Authentication Controller
 * Handles HTTP requests, cookie setting, and standard ApiResponse payloads.
 */
class AuthController {
  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.body);

      // Set rotated HttpOnly refresh cookie
      TokenService.setRefreshCookie(res, result.rawRefreshToken, result.refreshTokenExpiresAt);

      return ApiResponse.created(
        res,
        {
          user: result.user,
          accessToken: result.accessToken
        },
        'Account created successfully.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const result = await AuthService.login(req.body);

      // Set rotated HttpOnly refresh cookie
      TokenService.setRefreshCookie(res, result.rawRefreshToken, result.refreshTokenExpiresAt);

      return ApiResponse.success(
        res,
        {
          user: result.user,
          accessToken: result.accessToken
        },
        'Authentication successful.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req, res, next) {
    try {
      // 1. Check HttpOnly cookie first, then fallback to body parameter
      const rawRefreshToken = req.cookies?.[config.cookie.refreshCookieName] || req.body?.refreshToken;

      const result = await AuthService.refresh(rawRefreshToken);

      // Set rotated HttpOnly refresh cookie
      TokenService.setRefreshCookie(res, result.rawRefreshToken, result.refreshTokenExpiresAt);

      return ApiResponse.success(
        res,
        {
          user: result.user,
          accessToken: result.accessToken
        },
        'Session refreshed successfully.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res, next) {
    try {
      const rawRefreshToken = req.cookies?.[config.cookie.refreshCookieName] || req.body?.refreshToken;
      const userId = req.user?.id;

      await AuthService.logout(rawRefreshToken, userId);

      // Clear cookie
      TokenService.clearRefreshCookie(res);

      return ApiResponse.success(res, null, 'Logged out successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async me(req, res, next) {
    try {
      return ApiResponse.success(
        res,
        { user: req.user },
        'Current authenticated profile retrieved.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      await AuthService.changePassword(req.user.id, currentPassword, newPassword);

      // Clear existing refresh cookie since sessions were revoked
      TokenService.clearRefreshCookie(res);

      return ApiResponse.success(res, null, 'Password changed successfully. Please sign in with your new password.');
    } catch (error) {
      next(error);
    }
  }

  static async verifyEmail(req, res, next) {
    try {
      const { token } = req.body;
      await AuthService.verifyEmail(token);
      return ApiResponse.success(res, null, 'Email verified successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await AuthService.requestPasswordReset(email);
      return ApiResponse.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;
      await AuthService.resetPassword(token, newPassword);
      return ApiResponse.success(res, null, 'Password reset successfully. You may now sign in.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
