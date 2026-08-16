const express = require('express');
const router = express.Router();
const UploadController = require('../controllers/upload.controller');
const { uploadMiddleware } = require('../security/fileUploader');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Protected Upload Endpoints (ADMIN & MANAGER only)
router.post(
  '/image',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  uploadMiddleware.single('image'),
  UploadController.uploadSingle
);

router.post(
  '/images',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  uploadMiddleware.array('images', 10),
  UploadController.uploadMultiple
);

module.exports = router;
