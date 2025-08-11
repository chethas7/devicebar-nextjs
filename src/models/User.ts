// src/models/User.ts
import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

// 1. Define the interface for User document (for TypeScript)
export interface IUser extends Document {
  firstName?: string;
  lastName?: string;
  email: string;
  password?: string;
  isVerified: boolean;
  profileImage?: string;
  googleId?: string;
  provider?: "credentials" | "google";
  isAdmin: boolean; // <--- ADD THIS FIELD
  createdAt: Date;
  updatedAt: Date;
  comparePassword?(candidatePassword: string): Promise<boolean>;
}

// 2. Define the Mongoose Schema
const UserSchema: Schema<IUser> = new Schema(
  {
    firstName: {
      type: String,
      required: function () {
        return this.provider === "credentials";
      },
      trim: true,
      maxlength: [50, "First name cannot be more than 50 characters"],
    },
    lastName: {
      type: String,
      required: function () {
        return this.provider === "credentials";
      },
      trim: true,
      maxlength: [50, "Last name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/.+\@.+\..+/, "Please fill a valid email address"],
    },
    password: {
      type: String,
      required: function () {
        return this.provider === "credentials";
      },
      minlength: [6, "Password must be at least 6 characters long"],
      select: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    profileImage: {
      type: String,
      default: "https://placehold.co/40x40/cccccc/ffffff?text=User",
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    provider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    isAdmin: {
      // <--- ADD THIS FIELD
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Mongoose Pre-save Hook: Hash password before saving
UserSchema.pre("save", async function (next) {
  if (
    this.isModified("password") &&
    this.password &&
    this.provider === "credentials"
  ) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

// Mongoose Method: Compare password
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password || this.provider !== "credentials") {
    return false;
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

// 5. Export the Mongoose Model
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
