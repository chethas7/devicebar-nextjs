// src/models/Otp.ts
import mongoose, { Schema, Document, Model } from "mongoose";

// 1. Define the interface for Otp document (for TypeScript)
export interface IOtp extends Document {
  email: string;
  otp: string;
  firstName: string; // <--- CRITICAL: MUST BE PRESENT AND TYPED
  lastName: string; // <--- CRITICAL: MUST BE PRESENT AND TYPED
  password: string; // <--- CRITICAL: MUST BE PRESENT AND TYPED
  createdAt: Date;
  expiresAt: Date;
}

// 2. Define the Mongoose Schema
const OtpSchema: Schema<IOtp> = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true, // Only one active OTP per email at a time
    },
    otp: {
      type: String,
      required: true,
    },
    firstName: {
      // <--- CRITICAL: MUST BE DEFINED IN SCHEMA
      type: String,
      required: true,
    },
    lastName: {
      // <--- CRITICAL: MUST BE DEFINED IN SCHEMA
      type: String,
      required: true,
    },
    password: {
      // <--- CRITICAL: MUST BE DEFINED IN SCHEMA
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 300, // OTP expires after 300 seconds (5 minutes)
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create a TTL index on the 'createdAt' field to automatically delete documents after 'expires' seconds
OtpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 300 });

const Otp: Model<IOtp> =
  mongoose.models.Otp || mongoose.model<IOtp>("Otp", OtpSchema);

export default Otp;
