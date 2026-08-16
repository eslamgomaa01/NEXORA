const PasswordHasher = require('../security/passwordHasher');
const TokenService = require('./token.service');
const { UserEntity, AuthTokenEntity } = require('../models/postgres');
const { 
  UnauthorizedError, 
  ForbiddenError, 
  ConflictError, 
  BadRequestError, 
  NotFoundError 
} = require('../utils/apiError');
const logger = require('../utils/logger');
const config = require('../config/env');

/**
 * Authentication Business Logic Service
 * PostgreSQL Single Source of Truth for identity, credentials & sessions.
 */
class AuthService {
  /**
   * Register a new customer
   */
  static async register({ email, password, firstName, lastName, phone }) {
    const cleanEmail = email.toLowerCase().trim();

    // 1. Verify email uniqueness in PostgreSQL
    const existing = await UserEntity.findByEmail(cleanEmail);
    if (existing) {
      throw new ConflictError('An account with this email address already exists.');
    }

    // 2. Hash password with Argon2id
    const passwordHash = await PasswordHasher.hash(password);

    // 3. Insert user into PostgreSQL (Canonical role: CUSTOMER)
    const user = await UserEntity.create({
      email: cleanEmail,
      passwordHash,
      firstName,
      lastName,
      phone,
      role: 'CUSTOMER'
    });

    // 4. Generate email verification one-time token
    const verifyToken = TokenService.generateOneTimeToken(config.jwt.verificationExpiresInHours * 60);
    await AuthTokenEntity.createOneTimeToken({
      userId: user.id,
      tokenHash: verifyToken.tokenHash,
      type: 'EMAIL_VERIFICATION',
      expiresAt: verifyToken.expiresAt
    });

    // 5. Generate Access Token & Rotated Refresh Session
    const accessToken = TokenService.generateAccessToken(user);
    const refreshTokenData = TokenService.generateRefreshToken();

    await AuthTokenEntity.createRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenData.tokenHash,
      expiresAt: refreshTokenData.expiresAt
    });

    logger.info(`[AuthService]: New user registered: ${cleanEmail} (${user.public_id})`);

    return {
      user: {
        id: user.id,
        publicId: user.public_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        role: user.role,
        emailVerified: user.email_verified,
        createdAt: user.created_at
      },
      accessToken,
      rawRefreshToken: refreshTokenData.rawToken,
      refreshTokenExpiresAt: refreshTokenData.expiresAt
    };
  }

  /**
   * Authenticate user with credentials
   */
  static async login({ email, password }) {
    const cleanEmail = email.toLowerCase().trim();

    // 1. Locate user in PostgreSQL
    const user = await UserEntity.findByEmail(cleanEmail);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    // 2. Check Lockout State
    if (user.status === 'LOCKED' || (user.locked_until && new Date(user.locked_until) > new Date())) {
      const remainingMinutes = Math.max(1, Math.ceil((new Date(user.locked_until) - new Date()) / (60 * 1000)));
      throw new ForbiddenError(`Account is temporarily locked due to failed attempts. Try again in ${remainingMinutes} minute(s).`);
    }

    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      throw new ForbiddenError('Account is deactivated. Please contact customer support.');
    }

    // 3. Verify Argon2id Password Hash
    const isMatch = await PasswordHasher.verify(password, user.password_hash);
    if (!isMatch) {
      const lockRes = await UserEntity.incrementFailedLogin(
        user.id, 
        config.lockout.maxFailedAttempts, 
        config.lockout.lockDurationMinutes
      );

      logger.warn(`[AuthService]: Failed login attempt for ${cleanEmail} (attempt ${lockRes.failed_login_attempts})`);

      if (lockRes.locked_until && new Date(lockRes.locked_until) > new Date()) {
        throw new ForbiddenError(`Too many failed login attempts. Account locked for ${config.lockout.lockDurationMinutes} minutes.`);
      }

      throw new UnauthorizedError('Invalid email or password.');
    }

    // 4. Successful Authentication — Reset Failed Attempts & Update last_login_at
    await UserEntity.resetFailedLogin(user.id);

    // 5. Generate Access Token & Rotated Refresh Session
    const accessToken = TokenService.generateAccessToken(user);
    const refreshTokenData = TokenService.generateRefreshToken();

    await AuthTokenEntity.createRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenData.tokenHash,
      expiresAt: refreshTokenData.expiresAt
    });

    logger.info(`[AuthService]: Successful login for ${cleanEmail} (${user.public_id})`);

    return {
      user: {
        id: user.id,
        publicId: user.public_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        avatarUrl: user.avatar_url,
        role: user.role,
        emailVerified: user.email_verified,
        createdAt: user.created_at
      },
      accessToken,
      rawRefreshToken: refreshTokenData.rawToken,
      refreshTokenExpiresAt: refreshTokenData.expiresAt
    };
  }

  /**
   * Rotate Refresh Token & issue new Access Token
   */
  static async refresh(rawRefreshToken) {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('No refresh token provided.');
    }

    const tokenHash = TokenService.hashToken(rawRefreshToken);

    // 1. Verify existence in PostgreSQL
    const tokenRecord = await AuthTokenEntity.findValidToken(tokenHash, 'REFRESH');
    if (!tokenRecord) {
      throw new UnauthorizedError('Invalid or expired refresh token. Please sign in again.');
    }

    if (tokenRecord.is_revoked || tokenRecord.is_used) {
      // Token reuse detected! Revoke whole family for security
      await AuthTokenEntity.revokeFamily(tokenRecord.family_id);
      logger.warn(`[AuthService]: Revoked refresh token reuse detected! Family ${tokenRecord.family_id} terminated.`);
      throw new UnauthorizedError('Compromised session detected. Please sign in again.');
    }

    // 2. Load User
    const user = await UserEntity.findById(tokenRecord.user_id);
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedError('User account inactive or deleted.');
    }

    // 3. Generate new rotated refresh token
    const newRefreshData = TokenService.generateRefreshToken();
    await AuthTokenEntity.rotateRefreshToken(tokenHash, newRefreshData.tokenHash, newRefreshData.expiresAt);

    // 4. Generate new JWT Access Token
    const newAccessToken = TokenService.generateAccessToken(user);

    return {
      accessToken: newAccessToken,
      rawRefreshToken: newRefreshData.rawToken,
      refreshTokenExpiresAt: newRefreshData.expiresAt,
      user: {
        id: user.id,
        publicId: user.public_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        avatarUrl: user.avatar_url,
        role: user.role,
        emailVerified: user.email_verified
      }
    };
  }

  /**
   * Log out user & revoke refresh token
   */
  static async logout(rawRefreshToken, userId = null) {
    if (rawRefreshToken) {
      const tokenHash = TokenService.hashToken(rawRefreshToken);
      const token = await AuthTokenEntity.findValidToken(tokenHash, 'REFRESH');
      if (token) {
        await AuthTokenEntity.revokeFamily(token.family_id);
      }
    } else if (userId) {
      await AuthTokenEntity.revokeAllUserTokens(userId, 'REFRESH');
    }
  }

  /**
   * Change user password with current password verification
   */
  static async changePassword(userId, currentPassword, newPassword) {
    const user = await UserEntity.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    // Verify current password
    const isMatch = await PasswordHasher.verify(currentPassword, user.password_hash);
    if (!isMatch) {
      throw new BadRequestError('Current password is incorrect.');
    }

    // Hash new password
    const newHash = await PasswordHasher.hash(newPassword);
    await UserEntity.updatePasswordHash(userId, newHash);

    // Revoke all active refresh sessions to enforce re-authentication
    await AuthTokenEntity.revokeAllUserTokens(userId, 'REFRESH');

    logger.info(`[AuthService]: Password changed for user ${user.public_id}`);
  }

  /**
   * Verify email via one-time token
   */
  static async verifyEmail(rawToken) {
    const tokenHash = TokenService.hashToken(rawToken);
    const userId = await AuthTokenEntity.consumeOneTimeToken(tokenHash, 'EMAIL_VERIFICATION');

    if (!userId) {
      throw new BadRequestError('Invalid or expired email verification link.');
    }

    await UserEntity.setEmailVerified(userId);
    logger.info(`[AuthService]: Email verified for user ${userId}`);
  }

  /**
   * Request password reset token
   */
  static async requestPasswordReset(email) {
    const cleanEmail = (email || '').toLowerCase().trim();
    const user = await UserEntity.findByEmail(cleanEmail);

    if (user && user.status === 'ACTIVE') {
      const resetToken = TokenService.generateOneTimeToken(config.jwt.passwordResetExpiresInMinutes);
      await AuthTokenEntity.createOneTimeToken({
        userId: user.id,
        tokenHash: resetToken.tokenHash,
        type: 'PASSWORD_RESET',
        expiresAt: resetToken.expiresAt
      });

      logger.info(`[AuthService]: Password reset requested for ${cleanEmail}`);
    }

    // Always return generic safe message to prevent email enumeration
    return {
      message: 'If an account exists with this email address, password reset instructions have been dispatched.'
    };
  }

  /**
   * Reset password via valid one-time token
   */
  static async resetPassword(rawToken, newPassword) {
    const tokenHash = TokenService.hashToken(rawToken);
    const userId = await AuthTokenEntity.consumeOneTimeToken(tokenHash, 'PASSWORD_RESET');

    if (!userId) {
      throw new BadRequestError('Invalid or expired password reset link.');
    }

    const newHash = await PasswordHasher.hash(newPassword);
    await UserEntity.updatePasswordHash(userId, newHash);

    // Invalidate all active sessions for security
    await AuthTokenEntity.revokeAllUserTokens(userId, 'REFRESH');

    logger.info(`[AuthService]: Password reset completed for user ${userId}`);
  }
}

module.exports = AuthService;
