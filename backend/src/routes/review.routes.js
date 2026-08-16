const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/product/:productId', (req, res) => {
  return ApiResponse.success(res, { reviews: [], averageRating: 0 }, 'Product reviews retrieved (MongoDB SSoT)');
});

router.post('/product/:productId', authenticate, (req, res) => {
  return ApiResponse.created(res, { submitted: true }, 'Review submitted foundation ready');
});

module.exports = router;
