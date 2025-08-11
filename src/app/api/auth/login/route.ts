// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user by email, selecting only the password hash for comparison
    const userWithPassword = await User.findOne({ email }).select("+password");

    if (!userWithPassword) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Check if user signed up via Google (no password set)
    if (userWithPassword.provider === "google" && !userWithPassword.password) {
      return NextResponse.json(
        {
          message:
            "This account was registered via Google. Please sign in with Google.",
          type: "google_account",
        },
        { status: 401 }
      );
    }

    // Compare password using the fetched user object
    const isMatch = await userWithPassword.comparePassword(password);

    if (!isMatch) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Password is correct! Now, find the full user object without the password field
    const user = await User.findById(userWithPassword._id);

    if (!user) {
      return NextResponse.json(
        { message: "User not found after login" },
        { status: 404 }
      );
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    // Return success response with token and user info
    return NextResponse.json(
      {
        message: "Login successful",
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          isVerified: user.isVerified,
          profileImage: user.profileImage,
          isAdmin: user.isAdmin,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { message: error.message || "Something went wrong during login" },
      { status: 500 }
    );
  }
}
