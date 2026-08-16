const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/:productMongoId', authenticate, (req, res) => {
  return ApiResponse.success(res, { stock: { available: 0, reserved: 0 } }, 'Inventory status (PostgreSQL SSoT)');
});

router.post('/adjust', authenticate, authorizeRoles('admin', 'manager'), (req, res) => {
  return ApiResponse.success(res, { adjusted: true }, 'Inventory adjustment foundation ready');
});

module.exports = router;
