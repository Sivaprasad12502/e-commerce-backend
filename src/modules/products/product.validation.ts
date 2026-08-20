import { z } from "zod";

import { PRODUCT_STATUSES } from "./product.types.js";

const objectIdSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ObjectId"
  );

export const createProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(200),

    sku: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .transform((value) => value.toUpperCase()),

    description: z
      .string()
      .trim()
      .max(5000)
      .nullable()
      .optional(),

    price: z
      .number()
      .finite()
      .nonnegative(),

    salePrice: z
      .number()
      .finite()
      .nonnegative()
      .nullable()
      .optional(),

    stock: z
      .number()
      .int()
      .nonnegative(),

    category: objectIdSchema,

    status: z
      .enum(PRODUCT_STATUSES)
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.salePrice !== null &&
      data.salePrice !== undefined &&
      data.salePrice > data.price
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salePrice"],
        message:
          "Sale price cannot be greater than regular price",
      });
    }
  });

export const updateProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(200)
      .optional(),

    sku: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .transform((value) => value.toUpperCase())
      .optional(),

    description: z
      .string()
      .trim()
      .max(5000)
      .nullable()
      .optional(),

    price: z
      .number()
      .finite()
      .nonnegative()
      .optional(),

    salePrice: z
      .number()
      .finite()
      .nonnegative()
      .nullable()
      .optional(),

    stock: z
      .number()
      .int()
      .nonnegative()
      .optional(),

    category: objectIdSchema.optional(),

    status: z
      .enum(PRODUCT_STATUSES)
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.price !== undefined &&
      data.salePrice !== undefined &&
      data.salePrice !== null &&
      data.salePrice > data.price
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salePrice"],
        message:
          "Sale price cannot be greater than regular price",
      });
    }
  });

export const productListQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100)
    .optional(),

  category: objectIdSchema.optional(),

  minPrice: z.coerce
    .number()
    .nonnegative()
    .optional(),

  maxPrice: z.coerce
    .number()
    .nonnegative()
    .optional(),

  sortBy: z
    .enum([
      "name",
      "price",
      "createdAt",
    ])
    .default("createdAt"),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc"),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),
});

export type CreateProductInput =
  z.infer<typeof createProductSchema>;

export type UpdateProductInput =
  z.infer<typeof updateProductSchema>;

export type ProductListQuery =
  z.infer<typeof productListQuerySchema>;