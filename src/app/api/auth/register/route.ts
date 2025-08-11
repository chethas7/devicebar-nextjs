// src/app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect"; // Adjust path if needed
import User from "@/models/User"; // Adjust path if needed
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { firstName, lastName, email, password } = await request.json();

    // Basic validation
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      // If user exists but has no password (e.g., signed up with Google)
      if (!user.password && user.provider === "google") {
        // Option: Allow them to set a password now or guide to Google login
        return NextResponse.json(
          {
            message:
              "Account already exists with this email via Google. Please log in with Google or set a password.",
            type: "google_account_exists",
          },
          { status: 409 }
        ); // 409 Conflict
      }
      // If user exists with password
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      ); // 409 Conflict
    }

    // Create new user (password will be hashed by pre-save hook in User model)
    user = await User.create({
      firstName,
      lastName,
      email,
      password,
      isVerified: false,
      provider: "credentials",
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      {
        expiresIn: "1h", // Token expires in 1 hour
      }
    );

    // Return success response with token and user info
    return NextResponse.json(
      {
        message: "User registered successfully",
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          isVerified: user.isVerified,
          profileImage: user.profileImage,
        },
      },
      { status: 201 } // 201 Created
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    // Handle Mongoose validation errors or duplicate key errors
    if (error.code === 11000) {
      // Duplicate key error (e.g., email already exists)
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: error.message || "Something went wrong during registration" },
      { status: 500 }
    );
  }
}
