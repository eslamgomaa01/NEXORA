const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/rates', authenticate, (req, res) => {
  return ApiResponse.success(res, { rates: [] }, 'Shipping rates calculation foundation ready');
});

router.get('/track/:trackingNumber', (req, res) => {
  return ApiResponse.success(res, { tracking: null }, 'Shipping tracking foundation ready');
});

module.exports = router;
