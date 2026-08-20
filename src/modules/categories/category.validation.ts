import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must contain at least 2 characters")
    .max(100, "Category name cannot exceed 100 characters"),

  parentId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid parent category ID"
    )
    .nullable()
    .optional(),
});

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must contain at least 2 characters")
    .max(100, "Category name cannot exceed 100 characters")
    .optional(),

  parentId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid parent category ID"
    )
    .nullable()
    .optional(),
});

export type CreateCategoryInput = z.infer<
  typeof createCategorySchema
>;

export type UpdateCategoryInput = z.infer<
  typeof updateCategorySchema
>;