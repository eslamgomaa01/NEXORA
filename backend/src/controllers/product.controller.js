const ProductsService = require('../services/products.service');
const ApiResponse = require('../utils/apiResponse');

class ProductController {
  static async listProducts(req, res, next) {
    try {
      const result = await ProductsService.getProducts(req.query);
      return ApiResponse.success(
        res,
        { products: result.items },
        'Products retrieved successfully.',
        200,
        {
          page: result.page,
          limit: result.limit,
          total: result.total,
          pages: result.pages
        }
      );
    } catch (err) {
      next(err);
    }
  }

  static async getProduct(req, res, next) {
    try {
      const product = await ProductsService.getProductBySlug(req.params.slug);
      return ApiResponse.success(res, { product }, 'Product details retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async getFeaturedProducts(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 8;
      const result = await ProductsService.getFeaturedProducts(limit);
      return ApiResponse.success(res, { products: result.items }, 'Featured products retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async createProduct(req, res, next) {
    try {
      const product = await ProductsService.createProduct(req.body);
      return ApiResponse.created(
        res,
        { product },
        'Product created successfully with synchronized dual-database state.'
      );
    } catch (err) {
      next(err);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const product = await ProductsService.updateProduct(req.params.id, req.body);
      return ApiResponse.success(res, { product }, 'Product updated successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const result = await ProductsService.deleteProduct(req.params.id);
      return ApiResponse.success(res, result, 'Product archived successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProductController;
