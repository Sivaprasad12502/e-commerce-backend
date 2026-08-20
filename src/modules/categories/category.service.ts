import { Types } from "mongoose";

import { AppError } from "../../common/errors/AppError.js";
import { createSlug } from "../../common/utils/slug.js";
import { Category } from "./category.model.js";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./category.validation.js";
import { CategoryTreeNode } from "./category.types.js";

function normalizeParentId(
  parentId: string | null | undefined
): Types.ObjectId | null {
  if (!parentId) {
    return null;
  }

  return new Types.ObjectId(parentId);
}

export async function createCategory(
  input: CreateCategoryInput
) {
  const parentId = normalizeParentId(
    input.parentId
  );

  if (parentId) {
    const parentExists = await Category.exists({
      _id: parentId,
    });

    if (!parentExists) {
      throw new AppError(
        "Parent category not found",
        404,
        "PARENT_CATEGORY_NOT_FOUND"
      );
    }
  }

  const slug = createSlug(input.name);

  try {
    return await Category.create({
      name: input.name,
      slug,
      parentId,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "A category with this name already exists under the selected parent",
        409,
        "CATEGORY_ALREADY_EXISTS"
      );
    }

    throw error;
  }
}

export async function listCategories() {
  return Category.find()
    .sort({
      name: 1,
    })
    .lean();
}

export async function getCategoryById(
  categoryId: string
) {
  const category = await Category.findById(
    categoryId
  ).lean();

  if (!category) {
    throw new AppError(
      "Category not found",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  return category;
}

async function ensureNoCircularReference(
  categoryId: Types.ObjectId,
  newParentId: Types.ObjectId
): Promise<void> {
  let currentParentId:
    | Types.ObjectId
    | null = newParentId;

  const visited = new Set<string>();

  while (currentParentId) {
    const currentId = currentParentId.toString();

    if (visited.has(currentId)) {
      throw new AppError(
        "Circular category relationship detected",
        400,
        "CATEGORY_CYCLE_DETECTED"
      );
    }

    visited.add(currentId);

    if (currentParentId.equals(categoryId)) {
      throw new AppError(
        "A category cannot be moved under one of its descendants",
        400,
        "CATEGORY_CYCLE_DETECTED"
      );
    }

    const parent: { parentId: Types.ObjectId | null } | null = await Category.findById(
      currentParentId
    )
      .select("parentId")
      .lean();

    if (!parent) {
      throw new AppError(
        "Parent category not found",
        404,
        "PARENT_CATEGORY_NOT_FOUND"
      );
    }

    currentParentId = parent.parentId;
  }
}

export async function updateCategory(
  categoryId: string,
  input: UpdateCategoryInput
) {
  const category = await Category.findById(
    categoryId
  );

  if (!category) {
    throw new AppError(
      "Category not found",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  if (input.parentId !== undefined) {
    const newParentId = normalizeParentId(
      input.parentId
    );

    if (
      newParentId &&
      newParentId.equals(category._id)
    ) {
      throw new AppError(
        "A category cannot be its own parent",
        400,
        "CATEGORY_SELF_REFERENCE"
      );
    }

    if (newParentId) {
      await ensureNoCircularReference(
        category._id,
        newParentId
      );
    }

    category.parentId = newParentId;
  }

  if (input.name !== undefined) {
    category.name = input.name;
    category.slug = createSlug(input.name);
  }

  try {
    await category.save();

    return category;
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "A category with this name already exists under the selected parent",
        409,
        "CATEGORY_ALREADY_EXISTS"
      );
    }

    throw error;
  }
}

export async function getDescendantCategoryIds(
  categoryId: string
): Promise<Types.ObjectId[]> {
  const rootId = new Types.ObjectId(categoryId);

  const result: Types.ObjectId[] = [rootId];

  let currentLevel: Types.ObjectId[] = [rootId];

  while (currentLevel.length > 0) {
    const children = await Category.find({
      parentId: {
        $in: currentLevel,
      },
    })
      .select("_id")
      .lean();

    if (children.length === 0) {
      break;
    }

    const childIds = children.map(
      (child) => child._id
    );

    result.push(...childIds);

    currentLevel = childIds;
  }

  return result;
}

export async function getCategoryTree(): Promise<
  CategoryTreeNode[]
> {
  const categories = await Category.find()
    .sort({
      name: 1,
    })
    .lean();

  const nodeMap = new Map<
    string,
    CategoryTreeNode
  >();

  for (const category of categories) {
    nodeMap.set(category._id.toString(), {
      _id: category._id,
      name: category.name,
      slug: category.slug,
      parentId: category.parentId,
      children: [],
    });
  }

  const roots: CategoryTreeNode[] = [];

  for (const category of categories) {
    const node = nodeMap.get(
      category._id.toString()
    );

    if (!node) {
      continue;
    }

    if (!category.parentId) {
      roots.push(node);
      continue;
    }

    const parent = nodeMap.get(
      category.parentId.toString()
    );

    if (parent) {
      parent.children.push(node);
    }
  }

  return roots;
}

export async function deleteCategory(
  categoryId: string
): Promise<void> {
  const category = await Category.findById(
    categoryId
  );

  if (!category) {
    throw new AppError(
      "Category not found",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  const hasChildren = await Category.exists({
    parentId: category._id,
  });

  if (hasChildren) {
    throw new AppError(
      "Cannot delete a category that has child categories",
      409,
      "CATEGORY_HAS_CHILDREN"
    );
  }

  await Category.deleteOne({
    _id: category._id,
  });
}