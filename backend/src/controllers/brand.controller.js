const BrandsService = require('../services/brands.service');
const ApiResponse = require('../utils/apiResponse');

class BrandController {
  static async listBrands(req, res, next) {
    try {
      const brands = await BrandsService.listBrands(req.query);
      return ApiResponse.success(res, { brands }, 'Brands retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async getBrand(req, res, next) {
    try {
      const brand = await BrandsService.getBrandBySlug(req.params.slug);
      return ApiResponse.success(res, { brand }, 'Brand details retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async createBrand(req, res, next) {
    try {
      const brand = await BrandsService.createBrand(req.body);
      return ApiResponse.created(res, { brand }, 'Brand created successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async updateBrand(req, res, next) {
    try {
      const brand = await BrandsService.updateBrand(req.params.id, req.body);
      return ApiResponse.success(res, { brand }, 'Brand updated successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async deleteBrand(req, res, next) {
    try {
      const result = await BrandsService.deleteBrand(req.params.id);
      return ApiResponse.success(res, result, 'Brand deleted successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = BrandController;
