import {
  Schema,
  model,
  type HydratedDocument,
  type Types,
} from "mongoose";

import {
  ORDER_STATUSES,
  type OrderStatus,
} from "./order.types.js";

export interface IOrderItem {
  product: Types.ObjectId;

  name: string;
  sku: string;

  quantity: number;

  unitPrice: number;
  salePrice: number | null;

  totalPrice: number;
}

export interface IOrder {
  user: Types.ObjectId;

  items: IOrderItem[];

  subtotal: number;
  total: number;

  status: OrderStatus;

  createdAt: Date;
  updatedAt: Date;
}

export type OrderDocument =
  HydratedDocument<IOrder>;

const orderItemSchema =
  new Schema<IOrderItem>(
    {
      product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },

      name: {
        type: String,
        required: true,
      },

      sku: {
        type: String,
        required: true,
      },

      quantity: {
        type: Number,
        required: true,
        min: 1,
      },

      unitPrice: {
        type: Number,
        required: true,
        min: 0,
      },

      salePrice: {
        type: Number,
        default: null,
        min: 0,
      },

      totalPrice: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    {
      _id: false,
    }
  );

const orderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (
          items: IOrderItem[]
        ) => items.length > 0,
        message:
          "Order must contain at least one item",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "PENDING",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({
  user: 1,
  createdAt: -1,
});

orderSchema.index({
  status: 1,
  createdAt: -1,
});

export const Order = model<IOrder>(
  "Order",
  orderSchema
);