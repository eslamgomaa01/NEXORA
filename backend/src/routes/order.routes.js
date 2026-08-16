const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { createOrderSchema } = require('../validators/order.validator');
const OrderController = require('../controllers/order.controller');

const router = express.Router();

/**
 * @route   GET /api/v1/orders
 * @desc    Get order history for authenticated user (PostgreSQL SSoT)
 * @access  Private
 */
router.get('/', authenticate, OrderController.getMyOrders);

/**
 * @route   POST /api/v1/orders
 * @desc    Place new order with transactional integrity and inventory deduction
 * @access  Private / Authenticated
 */
router.post('/', authenticate, validate(createOrderSchema), OrderController.createOrder);

/**
 * @route   GET /api/v1/orders/:id
 * @desc    Get order details
 * @access  Private
 */
router.get('/:id', authenticate, OrderController.getOrderById);

module.exports = router;
