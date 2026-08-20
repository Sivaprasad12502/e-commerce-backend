import type { RequestHandler } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler.js";

import {
  createCategory,
  deleteCategory,
  getCategoryById,
  getCategoryTree,
  listCategories,
  updateCategory,
} from "./category.service.js";

type CategoryParams = {
  id: string;
};

export const create: RequestHandler =
  asyncHandler(async (req, res) => {
    const category = await createCategory(
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: {
        category,
      },
    });
  });

export const list: RequestHandler =
  asyncHandler(async (_req, res) => {
    const categories = await listCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: {
        categories,
      },
    });
  });

export const getTree: RequestHandler =
  asyncHandler(async (_req, res) => {
    const tree = await getCategoryTree();

    res.status(200).json({
      success: true,
      message: "Category tree retrieved successfully",
      data: {
        categories: tree,
      },
    });
  });

export const getOne: RequestHandler<CategoryParams> =
  asyncHandler(async (req, res) => {
    const category = await getCategoryById(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Category retrieved successfully",
      data: {
        category,
      },
    });
  });

export const update: RequestHandler<CategoryParams> =
  asyncHandler(async (req, res) => {
    const category = await updateCategory(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: {
        category,
      },
    });
  });

export const remove: RequestHandler<CategoryParams> =
  asyncHandler(async (req, res) => {
    await deleteCategory(req.params.id);

    res.status(204).send();
  });