// src/models/Specification.ts
import mongoose, { Schema, Document, Model } from "mongoose";

// Define the possible data types for a specification value
export type SpecificationValueType = "string" | "number" | "boolean" | "enum";

// 1. Define the interface for Specification document (for TypeScript)
export interface ISpecification extends Document {
  name: string; // e.g., "VRAM", "Cores", "Ray Tracing"
  slug: string; // e.g., "vram", "cores", "ray-tracing"
  category: mongoose.Types.ObjectId; // Reference to the Category model
  type: SpecificationValueType; // Data type: string, number, boolean, enum
  possibleValues?: string[]; // For 'enum' type, e.g., ["Yes", "No"], ["DDR4", "DDR5"]
  unit?: string; // For 'number' type, e.g., "GB", "GHz", "Watts"
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Define the Mongoose Schema
const SpecificationSchema: Schema<ISpecification> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Specification name is required"],
      trim: true,
      maxlength: [100, "Specification name cannot be more than 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "Specification slug is required"],
      trim: true,
      lowercase: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category", // Reference to the Category model
      required: [true, "Category is required for a specification"],
    },
    type: {
      type: String,
      enum: ["string", "number", "boolean", "enum"], // Enforce specific types
      required: [true, "Specification type is required"],
    },
    possibleValues: {
      type: [String], // Array of strings for enum types
      default: undefined, // Don't save empty array if not an enum
    },
    unit: {
      type: String,
      trim: true,
      maxlength: [20, "Unit cannot be more than 20 characters"],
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
SpecificationSchema.pre("save", function (next) {
  if (this.isModified("name") && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-*|-*$/g, "");
  }
  next();
});

// Add a compound unique index to ensure a specification name/slug is unique per category
SpecificationSchema.index({ name: 1, category: 1 }, { unique: true });
SpecificationSchema.index({ slug: 1, category: 1 }, { unique: true });

// 3. Export the Mongoose Model
const Specification: Model<ISpecification> =
  mongoose.models.Specification ||
  mongoose.model<ISpecification>("Specification", SpecificationSchema);

export default Specification;
