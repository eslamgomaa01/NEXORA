const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  return ApiResponse.success(res, { items: [], count: 0 }, 'Wishlist retrieved (MongoDB SSoT)');
});

router.post('/items', authenticate, (req, res) => {
  return ApiResponse.created(res, { added: true }, 'Item added to wishlist');
});

router.delete('/items/:productId', authenticate, (req, res) => {
  return ApiResponse.success(res, { removed: true }, 'Item removed from wishlist');
});

module.exports = router;
