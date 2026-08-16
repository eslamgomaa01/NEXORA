const express = require('express');
const { optionalAuth, authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/', optionalAuth, (req, res) => {
  return ApiResponse.success(res, { items: [], subtotal: 0, total: 0 }, 'Cart foundation ready');
});

router.post('/items', optionalAuth, (req, res) => {
  return ApiResponse.created(res, { added: true }, 'Add to cart foundation ready');
});

router.delete('/items/:itemId', optionalAuth, (req, res) => {
  return ApiResponse.success(res, { removed: true }, 'Remove from cart foundation ready');
});

module.exports = router;
