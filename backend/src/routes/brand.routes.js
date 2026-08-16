const express = require('express');
const router = express.Router();
const BrandController = require('../controllers/brand.controller');
const validate = require('../middleware/validate.middleware');
const { createBrandSchema, updateBrandSchema } = require('../validators/brand.validator');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Public endpoints
router.get('/', BrandController.listBrands);
router.get('/:slug', BrandController.getBrand);

// Protected Admin/Manager endpoints
router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(createBrandSchema),
  BrandController.createBrand
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  validate(updateBrandSchema),
  BrandController.updateBrand
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MANAGER'),
  BrandController.deleteBrand
);

module.exports = router;
