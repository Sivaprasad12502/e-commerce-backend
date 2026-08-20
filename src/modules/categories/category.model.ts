import {
  Schema,
  model,
  type HydratedDocument,
  type Types,
} from "mongoose";

export interface ICategory {
  name: string;
  slug: string;
  parentId: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CategoryDocument =
  HydratedDocument<ICategory>;

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

//
// Prevent duplicate category names under the
// same parent.
//
// This allows:
//
// Electronics
// Mobiles
//
// and:
//
// Electronics
// Computers
//
// but prevents two "Mobiles" categories
// directly under the same parent.
//

categorySchema.index(
  {
    parentId: 1,
    name: 1,
  },
  {
    unique: true,
  }
);

export const Category = model<ICategory>(
  "Category",
  categorySchema
);