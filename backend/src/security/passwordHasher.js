const argon2 = require('argon2');
const crypto = require('crypto');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Argon2id Password Hashing Service
 * Implements RFC 9106 Argon2id password hashing and verification.
 */
class PasswordHasher {
  /**
   * Hash a plaintext password with Argon2id
   * @param {string} password - Raw plaintext password
   * @returns {Promise<string>} - Formatted Argon2id hash string
   */
  static async hash(password) {
    if (!password || typeof password !== 'string') {
      throw new Error('Invalid password provided for hashing.');
    }

    try {
      const hash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: config.argon2.memoryCost,
        timeCost: config.argon2.timeCost,
        parallelism: config.argon2.parallelism
      });
      return hash;
    } catch (error) {
      logger.error(`[PasswordHasher]: Argon2id hash failed: ${error.message}`);
      throw new Error('Failed to securely hash password.');
    }
  }

  /**
   * Verify plaintext password against stored hash using constant-time comparison
   * @param {string} password - Plaintext password candidate
   * @param {string} hash - Stored password hash
   * @returns {Promise<boolean>} - True if match, false otherwise
   */
  static async verify(password, hash) {
    if (!password || !hash) {
      return false;
    }

    try {
      if (hash.startsWith('$argon2')) {
        return await argon2.verify(hash, password);
      }
      
      // Legacy or test hash comparison fallback
      return false;
    } catch (error) {
      logger.warn(`[PasswordHasher]: Verification error: ${error.message}`);
      return false;
    }
  }
}

module.exports = PasswordHasher;
