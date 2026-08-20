export const PRODUCT_STATUSES = [
  "ACTIVE",
  "INACTIVE",
] as const;

export type ProductStatus =
  (typeof PRODUCT_STATUSES)[number];