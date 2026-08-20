import { Router } from "express";

import {
  USER_ROLES,
} from "../../common/constants/roles.js";

import {
  authenticate,
} from "../../common/middleware/authenticate.js";

import {
  authorize,
} from "../../common/middleware/authorize.js";

import {
  validate,
} from "../../common/middleware/validate.js";

import {
  allOrders,
  create,
  myOrderById,
  myOrders,
  orderById,
  updateStatus,
} from "./order.controller.js";

import {
  createOrderSchema,
  orderIdParamsSchema,
  updateOrderStatusSchema,
} from "./order.validation.js";

const router = Router();

//
// All order routes require authentication.
//

router.use(authenticate);

//
// Customer routes.
//

/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     summary: Place a new order
 *     description: Creates a new order for the authenticated user. Validates product availability and stock, calculates prices (using sale price if applicable), and atomically reduces stock within a database transaction. Duplicate product entries in items are merged by summing their quantities.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 description: List of products and quantities to order
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                       pattern: '^[0-9a-fA-F]{24}$'
 *                       description: MongoDB ObjectId of the product
 *                       example: 60d5ec49f1b2c72b9c8e4d3a
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       maximum: 1000
 *                       description: Quantity to order
 *                       example: 2
 *           example:
 *             items:
 *               - productId: 60d5ec49f1b2c72b9c8e4d3a
 *                 quantity: 2
 *               - productId: 60d5ec49f1b2c72b9c8e4d3b
 *                 quantity: 1
 *     responses:
 *       201:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order placed successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *       400:
 *         description: One or more products were not found or are inactive
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: One or more products were not found or are inactive
 *               code: INVALID_ORDER_PRODUCTS
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Insufficient stock for one or more products
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Insufficient stock for Wireless Headphones
 *               code: INSUFFICIENT_STOCK
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/",
  validate(createOrderSchema),
  create
);

/**
 * @swagger
 * /api/v1/orders/my:
 *   get:
 *     summary: Get my orders
 *     description: Returns all orders belonging to the authenticated user, sorted by creation date (newest first).
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Orders retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     orders:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Order'
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/my",
  myOrders
);

/**
 * @swagger
 * /api/v1/orders/my/{id}:
 *   get:
 *     summary: Get my order by ID
 *     description: Returns a specific order belonging to the authenticated user. Only returns orders owned by the requesting user.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the order
 *         example: 60d5ec49f1b2c72b9c8e4d3a
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Order not found (or does not belong to the authenticated user)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Order not found
 *               code: ORDER_NOT_FOUND
 *       422:
 *         description: Validation failed (invalid ID format)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/my/:id",
  validate(
    orderIdParamsSchema,
    "params"
  ),
  myOrderById
);

//
// Admin routes.
//

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders (Admin)
 *     description: Returns all orders across all users with populated user information (name and email), sorted by creation date (newest first). Requires ADMIN role.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All orders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: All orders retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     orders:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Order'
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden — ADMIN role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: You do not have permission to perform this action
 *               code: FORBIDDEN
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/",
  authorize(USER_ROLES.ADMIN),
  allOrders
);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Get order by ID (Admin)
 *     description: Returns any order by its ID with populated user information. Requires ADMIN role.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the order
 *         example: 60d5ec49f1b2c72b9c8e4d3a
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden — ADMIN role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Order not found
 *               code: ORDER_NOT_FOUND
 *       422:
 *         description: Validation failed (invalid ID format)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id",
  authorize(USER_ROLES.ADMIN),
  validate(
    orderIdParamsSchema,
    "params"
  ),
  orderById
);

/**
 * @swagger
 * /api/v1/orders/{id}/status:
 *   patch:
 *     summary: Update order status (Admin)
 *     description: |
 *       Updates the status of an order. Only valid status transitions are allowed. Requires ADMIN role.
 *
 *       **Allowed status transitions:**
 *       - PENDING → CONFIRMED, CANCELLED
 *       - CONFIRMED → PROCESSING, CANCELLED
 *       - PROCESSING → SHIPPED, CANCELLED
 *       - SHIPPED → DELIVERED
 *       - DELIVERED → (no transitions allowed)
 *       - CANCELLED → (no transitions allowed)
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the order
 *         example: 60d5ec49f1b2c72b9c8e4d3a
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED]
 *                 description: New order status
 *                 example: CONFIRMED
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order status updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *       400:
 *         description: Invalid status transition
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Cannot change order status from DELIVERED to PENDING
 *               code: INVALID_ORDER_STATUS_TRANSITION
 *       401:
 *         description: Authentication required or invalid/expired access token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden — ADMIN role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.patch(
  "/:id/status",
  authorize(USER_ROLES.ADMIN),
  validate(
    orderIdParamsSchema,
    "params"
  ),
  validate(
    updateOrderStatusSchema
  ),
  updateStatus
);

export default router;