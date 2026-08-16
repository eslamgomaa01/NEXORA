const CategoriesService = require('../services/categories.service');
const ApiResponse = require('../utils/apiResponse');

class CategoryController {
  static async listCategories(req, res, next) {
    try {
      const categories = await CategoriesService.listCategories(req.query);
      return ApiResponse.success(res, { categories }, 'Categories retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async getCategory(req, res, next) {
    try {
      const category = await CategoriesService.getCategoryBySlug(req.params.slug);
      return ApiResponse.success(res, { category }, 'Category details retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async createCategory(req, res, next) {
    try {
      const category = await CategoriesService.createCategory(req.body);
      return ApiResponse.created(res, { category }, 'Category created successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async updateCategory(req, res, next) {
    try {
      const category = await CategoriesService.updateCategory(req.params.id, req.body);
      return ApiResponse.success(res, { category }, 'Category updated successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async deleteCategory(req, res, next) {
    try {
      const result = await CategoriesService.deleteCategory(req.params.id);
      return ApiResponse.success(res, result, 'Category deleted successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = CategoryController;
