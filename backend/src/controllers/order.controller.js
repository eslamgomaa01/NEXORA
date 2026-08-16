const OrdersService = require('../services/orders.service');
const ApiResponse = require('../utils/apiResponse');

/**
 * Order Placement and Customer Order History Controller
 */
class OrderController {
  /**
   * Place a new order with server-side price calculation and inventory deduction
   */
  static async createOrder(req, res, next) {
    try {
      const userId = req.user?.id || null;
      const order = await OrdersService.createOrder(userId, req.body);
      return ApiResponse.created(res, { order }, 'Order placed successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get orders for the authenticated customer
   */
  static async getMyOrders(req, res, next) {
    try {
      const orders = await OrdersService.getUserOrders(req.user.id);
      return ApiResponse.success(res, { orders, count: orders.length }, 'Orders retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single order by ID or order number
   */
  static async getOrderById(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || null;
      const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'MANAGER';
      const order = await OrdersService.getOrderById(id, userId, isAdmin);
      return ApiResponse.success(res, { order }, 'Order details retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: List all orders
   */
  static async listAllOrders(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;
      const orders = await OrdersService.listAllOrders(limit, offset);
      return ApiResponse.success(res, { orders, count: orders.length }, 'All orders retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Update order status
   */
  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const order = await OrdersService.updateOrderStatus(id, status);
      return ApiResponse.success(res, { order }, 'Order status updated.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = OrderController;
