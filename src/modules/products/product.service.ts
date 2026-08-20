import { Types } from "mongoose";

import { AppError } from "../../common/errors/AppError.js";
import { Category } from "../categories/category.model.js";
import {
  getDescendantCategoryIds,
} from "../categories/category.service.js";
import { Product } from "./product.model.js";

import type {
  CreateProductInput,
  ProductListQuery,
  UpdateProductInput,
} from "./product.validation.js";

export async function createProduct(
  input: CreateProductInput
) {
  const categoryExists =
    await Category.exists({
      _id: input.category,
    });

  if (!categoryExists) {
    throw new AppError(
      "Category not found",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  try {
    const product = await Product.create({
      name: input.name,
      sku: input.sku,
      description:
        input.description ?? null,
      price: input.price,
      salePrice:
        input.salePrice ?? null,
      stock: input.stock,
      category: new Types.ObjectId(
        input.category
      ),
      status:
        input.status ?? "ACTIVE",
    });

    return product;
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "A product with this SKU already exists",
        409,
        "PRODUCT_SKU_ALREADY_EXISTS"
      );
    }

    throw error;
  }
}
export async function getProductById(
  productId: string
) {
  const product = await Product.findById(
    productId
  )
    .populate(
      "category",
      "name slug parentId"
    )
    .lean();

  if (!product) {
    throw new AppError(
      "Product not found",
      404,
      "PRODUCT_NOT_FOUND"
    );
  }

  return product;
}


export async function listProducts(
  query: ProductListQuery,
  includeInactive = false
) {
  const filter: Record<string, unknown> = {};

  //
  // Customers should only see active products.
  //

  if (!includeInactive) {
    filter.status = "ACTIVE";
  }

  //
  // Search
  //

  if (query.search) {
    filter.$text = {
      $search: query.search,
    };
  }

  //
  // Price filtering
  //

  if (
    query.minPrice !== undefined ||
    query.maxPrice !== undefined
  ) {
    const priceFilter: Record<
      string,
      number
    > = {};

    if (query.minPrice !== undefined) {
      priceFilter.$gte = query.minPrice;
    }

    if (query.maxPrice !== undefined) {
      priceFilter.$lte = query.maxPrice;
    }

    filter.price = priceFilter;
  }

  //
  // Category filtering.
  //
  // If category is provided, include all
  // descendants.
  //

  if (query.category) {
    const categoryIds =
      await getDescendantCategoryIds(
        query.category
      );

    filter.category = {
      $in: categoryIds,
    };
  }

  //
  // Pagination
  //

  const skip =
    (query.page - 1) * query.limit;

  //
  // Sorting
  //

  const sortDirection =
    query.sortOrder === "asc" ? 1 : -1;

  const sort: Record<string, 1 | -1> = {
    [query.sortBy]: sortDirection,
  };

  const [products, total] =
    await Promise.all([
      Product.find(filter)
        .populate(
          "category",
          "name slug parentId"
        )
        .sort(sort)
        .skip(skip)
        .limit(query.limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

  const totalPages =
    Math.ceil(total / query.limit);

  return {
    products,

    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
      hasNextPage:
        query.page < totalPages,
      hasPreviousPage:
        query.page > 1,
    },
  };
}
export async function updateProduct(
  productId: string,
  input: UpdateProductInput
) {
  const product =
    await Product.findById(productId);

  if (!product) {
    throw new AppError(
      "Product not found",
      404,
      "PRODUCT_NOT_FOUND"
    );
  }

  //
  // Validate category if changing it.
  //

  if (input.category) {
    const categoryExists =
      await Category.exists({
        _id: input.category,
      });

    if (!categoryExists) {
      throw new AppError(
        "Category not found",
        404,
        "CATEGORY_NOT_FOUND"
      );
    }

    product.category =
      new Types.ObjectId(
        input.category
      );
  }

  if (input.name !== undefined) {
    product.name = input.name;
  }

  if (input.sku !== undefined) {
    product.sku = input.sku;
  }

  if (input.description !== undefined) {
    product.description =
      input.description;
  }

  if (input.price !== undefined) {
    product.price = input.price;
  }

  if (input.salePrice !== undefined) {
    product.salePrice =
      input.salePrice;
  }

  if (input.stock !== undefined) {
    product.stock = input.stock;
  }

  if (input.status !== undefined) {
    product.status = input.status;
  }

  //
  // Validate price relationship again because
  // price and salePrice may be updated separately.
  //

  if (
    product.salePrice !== null &&
    product.salePrice > product.price
  ) {
    throw new AppError(
      "Sale price cannot be greater than regular price",
      400,
      "INVALID_SALE_PRICE"
    );
  }

  try {
    await product.save();

    return product;
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "A product with this SKU already exists",
        409,
        "PRODUCT_SKU_ALREADY_EXISTS"
      );
    }

    throw error;
  }
}
export async function deleteProduct(
  productId: string
) {
  const product =
    await Product.findById(productId);

  if (!product) {
    throw new AppError(
      "Product not found",
      404,
      "PRODUCT_NOT_FOUND"
    );
  }

  await Product.deleteOne({
    _id: product._id,
  });
}