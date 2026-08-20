import type { RequestHandler } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler.js";

import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "./product.service.js";

type ProductParams = {
  id: string;
};

export const create: RequestHandler = asyncHandler(async (req, res) => {
  const product = await createProduct(req.body);

  res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: {
      product,
    },
  });
});

export const list: RequestHandler =
  asyncHandler(async (req, res) => {
    const result = await listProducts(req.query as any);

    res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: result,
    });
  });

/**
 * Admin product listing includes inactive products.
 */
export const adminList: RequestHandler =
  asyncHandler(async (req, res) => {
    const result = await listProducts(
      req.query as any,
      true // includeInactive
    );

    res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: result,
    });
  });

export const getOne: RequestHandler<ProductParams> = asyncHandler(
  async (req, res) => {
    const product = await getProductById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      data: {
        product,
      },
    });
  },
);

export const update: RequestHandler<ProductParams> = asyncHandler(
  async (req, res) => {
    const product = await updateProduct(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: {
        product,
      },
    });
  },
);

export const remove: RequestHandler<ProductParams> = asyncHandler(
  async (req, res) => {
    await deleteProduct(req.params.id);

    res.status(204).send();
  },
);
