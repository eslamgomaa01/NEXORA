const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.post('/validate', authenticate, (req, res) => {
  return ApiResponse.success(res, { valid: false, message: 'Coupon validation foundation ready' }, 'Coupon checked');
});

module.exports = router;
