const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/category.controller');
const validate = require('../middleware/validate.middleware');
const { createCategorySchema, updateCategorySchema } = require('../validators/category.validator');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Public endpoints
router.get('/', CategoryController.listCategories);
router.get('/:slug', CategoryController.getCategory);

// Protected Admin/Manager endpoints
router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(createCategorySchema),
  CategoryController.createCategory
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(updateCategorySchema),
  CategoryController.updateCategory
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  CategoryController.deleteCategory
);

module.exports = router;
