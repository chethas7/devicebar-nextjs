// src/models/Review.ts
import mongoose, { Schema, Document, Model } from "mongoose";
import { IUser } from "./User";
import { IProduct } from "./Product";

export interface IReview extends Document {
  user: mongoose.Types.ObjectId | IUser;
  product: mongoose.Types.ObjectId | IProduct;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema: Schema<IReview> = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Review must belong to a user"],
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Review must belong to a product"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
    },
    comment: {
      type: String,
      required: [true, "Review comment cannot be empty"],
      trim: true,
      maxlength: [1000, "Comment cannot be more than 1000 characters"],
    },
  },
  {
    timestamps: true,
  }
);

ReviewSchema.index({ user: 1, product: 1 }, { unique: true });

const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;
