// src/models/Category.ts
import mongoose, { Schema, Document, Model } from "mongoose";

// 1. Define the interface for Category document (for TypeScript)
export interface ICategory extends Document {
  name: string;
  slug: string; // URL-friendly version of the name (e.g., "graphics-cards")
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Define the Mongoose Schema
const CategorySchema: Schema<ICategory> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      maxlength: [100, "Category name cannot be more than 100 characters"],
    },
    slug: {
      type: String,
      // REMOVED: required: [true, 'Category slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot be more than 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Mongoose pre-save hook to generate slug from name if not provided
CategorySchema.pre("save", function (next) {
  if (this.isModified("name") && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-*|-*$/g, "");
  }
  next();
});

// Add a compound unique index to ensure a specification name/slug is unique per category
CategorySchema.index({ name: 1, category: 1 }, { unique: true });
CategorySchema.index({ slug: 1, category: 1 }, { unique: true });

// 3. Export the Mongoose Model
const Category: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);

export default Category;
