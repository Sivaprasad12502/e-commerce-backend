import type { RequestHandler } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler.js";

import {
  createOrder,
  getAllOrders,
  getMyOrderById,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "./order.service.js";

type OrderParams = {
  id: string;
};

export const create: RequestHandler = asyncHandler(
  async (req, res) => {
    const userId = req.user!.id;

    const order = await createOrder(userId, req.body);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: {
        order,
      },
    });
  }
);

export const myOrders: RequestHandler = asyncHandler(
  async (req, res) => {
    const userId = req.user!.id;

    const orders = await getMyOrders(userId);

    res.status(200).json({
      success: true,
      message: "Orders retrieved successfully",
      data: {
        orders,
      },
    });
  }
);

export const myOrderById: RequestHandler<OrderParams> = asyncHandler(
  async (req, res) => {
    const userId = req.user!.id;

    const order = await getMyOrderById(userId, req.params.id);

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data: {
        order,
      },
    });
  }
);

export const allOrders: RequestHandler = asyncHandler(
  async (_req, res) => {
    const orders = await getAllOrders();

    res.status(200).json({
      success: true,
      message: "All orders retrieved successfully",
      data: {
        orders,
      },
    });
  }
);

export const orderById: RequestHandler<OrderParams> = asyncHandler(
  async (req, res) => {
    const order = await getOrderById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data: {
        order,
      },
    });
  }
);

export const updateStatus: RequestHandler<OrderParams> = asyncHandler(
  async (req, res) => {
    const order = await updateOrderStatus(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: {
        order,
      },
    });
  }
);