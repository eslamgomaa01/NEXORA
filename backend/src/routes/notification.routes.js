const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  return ApiResponse.success(res, { notifications: [], unreadCount: 0 }, 'Notifications retrieved (MongoDB SSoT)');
});

router.patch('/:id/read', authenticate, (req, res) => {
  return ApiResponse.success(res, { markedRead: true }, 'Notification marked as read');
});

module.exports = router;
