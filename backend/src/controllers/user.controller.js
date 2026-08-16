const UsersService = require('../services/users.service');
const ApiResponse = require('../utils/apiResponse');

/**
 * User Profile & Address Controller
 */
class UserController {
  static async getMe(req, res, next) {
    try {
      const profile = await UsersService.getProfile(req.user.id);
      return ApiResponse.success(res, { user: profile }, 'Profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async updateMe(req, res, next) {
    try {
      const updated = await UsersService.updateProfile(req.user.id, req.body);
      return ApiResponse.success(res, { user: updated }, 'Profile updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getAddresses(req, res, next) {
    try {
      const addresses = await UsersService.getAddresses(req.user.id);
      return ApiResponse.success(res, { addresses }, 'Addresses retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async createAddress(req, res, next) {
    try {
      const address = await UsersService.createAddress(req.user.id, req.body);
      return ApiResponse.created(res, { address }, 'Address created successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async updateAddress(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await UsersService.updateAddress(id, req.user.id, req.body);
      return ApiResponse.success(res, { address: updated }, 'Address updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async deleteAddress(req, res, next) {
    try {
      const { id } = req.params;
      await UsersService.deleteAddress(id, req.user.id);
      return ApiResponse.success(res, null, 'Address deleted successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async setDefaultAddress(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await UsersService.setDefaultAddress(id, req.user.id);
      return ApiResponse.success(res, { address: updated }, 'Default address updated.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
