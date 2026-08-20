import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ObjectId"
  );

export const createOrderSchema =
  z.object({
    items: z
      .array(
        z.object({
          productId: objectIdSchema,

          quantity: z
            .number()
            .int()
            .min(1)
            .max(1000),
        })
      )
      .min(1),
  });

export const orderIdParamsSchema =
  z.object({
    id: objectIdSchema,
  });

export const updateOrderStatusSchema =
  z.object({
    status: z.enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ]),
  });

export type CreateOrderInput =
  z.infer<typeof createOrderSchema>;

export type UpdateOrderStatusInput =
  z.infer<
    typeof updateOrderStatusSchema
  >;