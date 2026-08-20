import {
  Schema,
  model,
  type HydratedDocument,
  type Types,
} from "mongoose";

import {
  PRODUCT_STATUSES,
  type ProductStatus,
} from "./product.types.js";

export interface IProduct {
  name: string;
  sku: string;
  description: string | null;

  price: number;
  salePrice: number | null;

  stock: number;

  category: Types.ObjectId;

  status: ProductStatus;

  createdAt: Date;
  updatedAt: Date;
}

export type ProductDocument =
  HydratedDocument<IProduct>;

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: null,
      trim: true,
      maxlength: 5000,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    salePrice: {
      type: Number,
      default: null,
      min: 0,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: PRODUCT_STATUSES,
      default: "ACTIVE",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Useful for product listing.
 */
productSchema.index({
  name: "text",
  description: "text",
});

/**
 * Useful for filtering active products
 * by category.
 */
productSchema.index({
  category: 1,
  status: 1,
});

/**
 * Useful for price filtering/sorting.
 */
productSchema.index({
  price: 1,
});

/**
 * Useful for sorting by newest products.
 */
productSchema.index({
  createdAt: -1,
});

export const Product = model<IProduct>(
  "Product",
  productSchema
);