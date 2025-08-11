// src/models/Product.ts
import mongoose, { Schema, Document, Model } from "mongoose";
import { IReview } from "./Review";
import { ICategory } from "./Category";
import { ISpecification } from "./Specification";

interface IProductSpecification {
  attribute: mongoose.Types.ObjectId | ISpecification;
  value: Schema.Types.Mixed;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  category: mongoose.Types.ObjectId | ICategory;
  images: string[];
  stock: number;
  brand?: string;
  model?: string;
  specifications: IProductSpecification[];
  isFeatured: boolean;
  isActive: boolean;
  reviews: mongoose.Types.ObjectId[] | IReview[];
  averageRating: number;
  numReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema<IProduct> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name cannot be more than 200 characters"],
    },
    slug: {
      type: String,
      // REMOVED: required: [true, 'Product slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: [
        1000,
        "Product description cannot be more than 1000 characters",
      ],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
    },
    images: {
      type: [String],
      default: [],
    },
    stock: {
      type: Number,
      required: [true, "Product stock is required"],
      min: [0, "Stock cannot be negative"],
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [100, "Brand cannot be more than 100 characters"],
    },
    model: {
      type: String,
      trim: true,
      maxlength: [100, "Model cannot be more than 100 characters"],
    },
    specifications: [
      {
        attribute: {
          type: Schema.Types.ObjectId,
          ref: "Specification",
          required: true,
        },
        value: {
          type: Schema.Types.Mixed,
          required: true,
        },
      },
    ],
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.pre("save", function (next) {
  if (this.isModified("name") && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-*|-*$/g, "");
  }
  next();
});

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
