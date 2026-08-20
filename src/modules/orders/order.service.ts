import mongoose, {
  Types,
} from "mongoose";

import { AppError } from "../../common/errors/AppError.js";

import { Product } from "../products/product.model.js";

import { Order } from "./order.model.js";

import type {
  CreateOrderInput,
  UpdateOrderStatusInput,
} from "./order.validation.js";
import { OrderStatus } from "./order.types.js";


const allowedTransitions:
  Record<
    OrderStatus,
    OrderStatus[]
  > = {
    PENDING: [
      "CONFIRMED",
      "CANCELLED",
    ],

    CONFIRMED: [
      "PROCESSING",
      "CANCELLED",
    ],

    PROCESSING: [
      "SHIPPED",
      "CANCELLED",
    ],

    SHIPPED: [
      "DELIVERED",
    ],

    DELIVERED: [],

    CANCELLED: [],
  };

export async function createOrder(
  userId: string,
  input: CreateOrderInput
) {
  const session =
    await mongoose.startSession();

  try {
    let createdOrder: unknown;

    await session.withTransaction(
      async () => {
        //
        // Normalize duplicate products.
        //

        const quantityMap =
          new Map<string, number>();

        for (const item of input.items) {
          const current =
            quantityMap.get(
              item.productId
            ) ?? 0;

          quantityMap.set(
            item.productId,
            current + item.quantity
          );
        }

        const productIds =
          Array.from(
            quantityMap.keys()
          );

        //
        // Load products.
        //

        const products =
          await Product.find({
            _id: {
              $in: productIds.map(
                (id) =>
                  new Types.ObjectId(id)
              ),
            },

            status: "ACTIVE",
          })
            .session(session)
            .lean();

        //
        // Validate that every requested
        // product exists.
        //

        if (
          products.length !==
          productIds.length
        ) {
          throw new AppError(
            "One or more products were not found or are inactive",
            400,
            "INVALID_ORDER_PRODUCTS"
          );
        }

        const productMap =
          new Map(
            products.map((product) => [
              product._id.toString(),
              product,
            ])
          );

        //
        // Prepare order items.
        //

        const orderItems = [];

        let subtotal = 0;

        for (const productId of productIds) {
          const product =
            productMap.get(productId);

          if (!product) {
            throw new AppError(
              "Product not found",
              404,
              "PRODUCT_NOT_FOUND"
            );
          }

          const quantity =
            quantityMap.get(
              productId
            )!;

          //
          // Stock validation.
          //

          if (
            product.stock < quantity
          ) {
            throw new AppError(
              `Insufficient stock for ${product.name}`,
              409,
              "INSUFFICIENT_STOCK"
            );
          }

          //
          // Determine actual selling price.
          //

          const sellingPrice =
            product.salePrice !== null &&
            product.salePrice <
              product.price
              ? product.salePrice
              : product.price;

          const totalPrice =
            sellingPrice * quantity;

          subtotal += totalPrice;

          orderItems.push({
            product:
              product._id,

            name:
              product.name,

            sku:
              product.sku,

            quantity,

            unitPrice:
              product.price,

            salePrice:
              product.salePrice,

            totalPrice,
          });
        }

        //
        // For now:
        //
        // subtotal = total
        //
        // Later we can add tax,
        // shipping, discounts, etc.
        //

        const total = subtotal;

        //
        // Reduce stock atomically.
        //
        // The condition stock >= quantity
        // prevents overselling.
        //

        for (const item of orderItems) {
          const result =
            await Product.updateOne(
              {
                _id: item.product,
                status: "ACTIVE",

                stock: {
                  $gte: item.quantity,
                },
              },
              {
                $inc: {
                  stock:
                    -item.quantity,
                },
              }
            ).session(session);

          if (
            result.modifiedCount !== 1
          ) {
            throw new AppError(
              `Insufficient stock for ${item.name}`,
              409,
              "INSUFFICIENT_STOCK"
            );
          }
        }

        //
        // Create order.
        //

        const [order] =
          await Order.create(
            [
              {
                user:
                  new Types.ObjectId(
                    userId
                  ),

                items:
                  orderItems,

                subtotal,

                total,

                status: "PENDING",
              },
            ],
            {
              session,
            }
          );

        createdOrder = order;
      }
    );

    return createdOrder;
  } finally {
    await session.endSession();
  }
}

export async function getMyOrders(
  userId: string
) {
  return Order.find({
    user: new Types.ObjectId(userId),
  })
    .sort({
      createdAt: -1,
    })
    .lean();
}
export async function getMyOrderById(
  userId: string,
  orderId: string
) {
  const order =
    await Order.findOne({
      _id: orderId,
      user: new Types.ObjectId(userId),
    }).lean();

  if (!order) {
    throw new AppError(
      "Order not found",
      404,
      "ORDER_NOT_FOUND"
    );
  }

  return order;
}
export async function getAllOrders() {
  return Order.find()
    .populate(
      "user",
      "name email"
    )
    .sort({
      createdAt: -1,
    })
    .lean();
}
export async function getOrderById(
  orderId: string
) {
  const order =
    await Order.findById(orderId)
      .populate(
        "user",
        "name email"
      )
      .lean();

  if (!order) {
    throw new AppError(
      "Order not found",
      404,
      "ORDER_NOT_FOUND"
    );
  }

  return order;
}

export async function updateOrderStatus(
  orderId: string,
  input: UpdateOrderStatusInput
) {
  const order =
    await Order.findById(orderId);

  if (!order) {
    throw new AppError(
      "Order not found",
      404,
      "ORDER_NOT_FOUND"
    );
  }

  const currentStatus =
    order.status;

  const newStatus =
    input.status;

  if (
    currentStatus === newStatus
  ) {
    return order;
  }

  const allowed =
    allowedTransitions[
      currentStatus
    ];

  if (
    !allowed.includes(newStatus)
  ) {
    throw new AppError(
      `Cannot change order status from ${currentStatus} to ${newStatus}`,
      400,
      "INVALID_ORDER_STATUS_TRANSITION"
    );
  }

  order.status = newStatus;

  await order.save();

  return order;
}