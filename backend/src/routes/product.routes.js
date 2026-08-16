const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/product.controller');
const validate = require('../middleware/validate.middleware');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Public endpoints
router.get('/', ProductController.listProducts);
router.get('/featured', ProductController.getFeaturedProducts);
router.get('/:slug', ProductController.getProduct);

// Protected Admin/Manager endpoints
router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(createProductSchema),
  ProductController.createProduct
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(updateProductSchema),
  ProductController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  ProductController.deleteProduct
);

module.exports = router;
