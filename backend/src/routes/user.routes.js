const express = require('express');
const validate = require('../middleware/validate.middleware');
const { 
  updateProfileSchema, 
  createAddressSchema, 
  updateAddressSchema 
} = require('../validators/user.validator');
const { authenticate } = require('../middleware/auth.middleware');
const UserController = require('../controllers/user.controller');

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/users/me
 * @desc    Get full profile of current authenticated user
 * @access  Private
 */
router.get('/me', UserController.getMe);

/**
 * @route   PATCH /api/v1/users/me
 * @desc    Update profile fields (firstName, lastName, phone, avatarUrl)
 * @access  Private
 */
router.patch(
  '/me',
  validate(updateProfileSchema),
  UserController.updateMe
);

/**
 * @route   GET /api/v1/users/me/addresses
 * @desc    Get all saved addresses for current user
 * @access  Private
 */
router.get('/me/addresses', UserController.getAddresses);

/**
 * @route   POST /api/v1/users/me/addresses
 * @desc    Add new address to address book
 * @access  Private
 */
router.post(
  '/me/addresses',
  validate(createAddressSchema),
  UserController.createAddress
);

/**
 * @route   PATCH /api/v1/users/me/addresses/:id
 * @desc    Update existing address (IDOR protected)
 * @access  Private
 */
router.patch(
  '/me/addresses/:id',
  validate(updateAddressSchema),
  UserController.updateAddress
);

/**
 * @route   DELETE /api/v1/users/me/addresses/:id
 * @desc    Delete address from address book (IDOR protected)
 * @access  Private
 */
router.delete('/me/addresses/:id', UserController.deleteAddress);

/**
 * @route   POST /api/v1/users/me/addresses/:id/default
 * @desc    Set address as primary default
 * @access  Private
 */
router.post('/me/addresses/:id/default', UserController.setDefaultAddress);

module.exports = router;
