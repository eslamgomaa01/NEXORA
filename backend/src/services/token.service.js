const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/env');

/**
 * Security Token & Session Service
 * Handles Access Token (JWT), Rotated Refresh Tokens, and Single-Use Tokens.
 */
class TokenService {
  /**
   * Generate short-lived JWT Access Token
   * @param {Object} user - User entity
   * @returns {string} - Signed JWT
   */
  static generateAccessToken(user) {
    const payload = {
      id: user.id,
      publicId: user.public_id || user.publicId,
      email: user.email,
      role: user.role || 'CUSTOMER'
    };

    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
      issuer: 'auracommerce-api',
      audience: 'auracommerce-client'
    });
  }

  /**
   * Verify JWT Access Token
   * @param {string} token 
   * @returns {Object} decoded payload
   */
  static verifyAccessToken(token) {
    return jwt.verify(token, config.jwt.secret, {
      issuer: 'auracommerce-api',
      audience: 'auracommerce-client'
    });
  }

  /**
   * Generate high-entropy 64-byte random Refresh Token
   * Returns both raw token (for cookie) and SHA-256 hash (for PostgreSQL persistence)
   */
  static generateRefreshToken() {
    const rawToken = crypto.randomBytes(64).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + config.jwt.refreshExpiresInDays);

    return {
      rawToken,
      tokenHash,
      expiresAt
    };
  }

  /**
   * Generate secure one-time token for email verification or password reset
   * @param {number} expiresInMinutes 
   */
  static generateOneTimeToken(expiresInMinutes = 60) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

    return {
      rawToken,
      tokenHash,
      expiresAt
    };
  }

  /**
   * SHA-256 hash helper for token storage in PostgreSQL
   * @param {string} token 
   * @returns {string} hex hash
   */
  static hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Set HttpOnly Refresh Cookie on Express Response
   * @param {Response} res 
   * @param {string} rawToken 
   * @param {Date} expiresAt 
   */
  static setRefreshCookie(res, rawToken, expiresAt) {
    res.cookie(config.cookie.refreshCookieName, rawToken, {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: config.cookie.path,
      expires: expiresAt
    });
  }

  /**
   * Clear HttpOnly Refresh Cookie
   * @param {Response} res 
   */
  static clearRefreshCookie(res) {
    res.clearCookie(config.cookie.refreshCookieName, {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: config.cookie.path
    });
  }
}

module.exports = TokenService;
