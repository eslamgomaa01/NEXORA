const { UserEntity, AddressEntity } = require('../models/postgres');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/apiError');
const logger = require('../utils/logger');

/**
 * User Profile & Address Book Service
 * Encapsulates PostgreSQL transactions and IDOR validation.
 */
class UsersService {
  /**
   * Get user profile by ID
   */
  static async getProfile(userId) {
    const user = await UserEntity.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found.');
    }

    return {
      id: user.id,
      publicId: user.public_id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      avatarUrl: user.avatar_url,
      role: user.role,
      status: user.status,
      emailVerified: user.email_verified,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
  }

  /**
   * Update editable profile fields (First Name, Last Name, Phone, Avatar)
   */
  static async updateProfile(userId, updateData) {
    const updated = await UserEntity.updateProfile(userId, {
      firstName: updateData.firstName,
      lastName: updateData.lastName,
      phone: updateData.phone,
      avatarUrl: updateData.avatarUrl
    });

    if (!updated) {
      throw new NotFoundError('User profile not found.');
    }

    logger.info(`[UsersService]: Profile updated for user ${updated.public_id}`);

    return {
      id: updated.id,
      publicId: updated.public_id,
      email: updated.email,
      firstName: updated.first_name,
      lastName: updated.last_name,
      phone: updated.phone,
      avatarUrl: updated.avatar_url,
      role: updated.role,
      status: updated.status,
      emailVerified: updated.email_verified,
      updatedAt: updated.updated_at
    };
  }

  /**
   * Get all addresses for user
   */
  static async getAddresses(userId) {
    return await AddressEntity.findByUserId(userId);
  }

  /**
   * Add a new shipping or billing address
   */
  static async createAddress(userId, addressData) {
    const address = await AddressEntity.create(userId, addressData);
    logger.info(`[UsersService]: New address ${address.id} created for user ${userId}`);
    return address;
  }

  /**
   * Update existing address with strict IDOR ownership check
   */
  static async updateAddress(addressId, userId, addressData) {
    const existing = await AddressEntity.findByIdAndUserId(addressId, userId);
    if (!existing) {
      throw new NotFoundError('Address not found or unauthorized.');
    }

    const updated = await AddressEntity.update(addressId, userId, addressData);
    return updated;
  }

  /**
   * Delete address with IDOR ownership check
   */
  static async deleteAddress(addressId, userId) {
    const existing = await AddressEntity.findByIdAndUserId(addressId, userId);
    if (!existing) {
      throw new NotFoundError('Address not found or unauthorized.');
    }

    await AddressEntity.delete(addressId, userId);
    logger.info(`[UsersService]: Address ${addressId} deleted by user ${userId}`);
  }

  /**
   * Set address as default with atomic transaction
   */
  static async setDefaultAddress(addressId, userId) {
    const existing = await AddressEntity.findByIdAndUserId(addressId, userId);
    if (!existing) {
      throw new NotFoundError('Address not found or unauthorized.');
    }

    return await AddressEntity.setDefault(addressId, userId);
  }

  /**
   * Admin: List users
   */
  static async listUsers(limit = 20, offset = 0) {
    return await UserEntity.listAll(limit, offset);
  }
}

module.exports = UsersService;
