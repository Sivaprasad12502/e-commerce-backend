import type { Types } from "mongoose";

export interface CategoryTreeNode {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  parentId: Types.ObjectId | null;
  children: CategoryTreeNode[];
}