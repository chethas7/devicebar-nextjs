// src/app/api/auth/verify-otp/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Otp from "@/models/Otp";
import User from "@/models/User";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { message: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord) {
      return NextResponse.json(
        { message: "OTP not found or expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (otpRecord.otp !== otp) {
      return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    }

    const { firstName, lastName, password } = otpRecord;

    let user = await User.findOne({ email });
    if (user) {
      if (!user.password && user.provider === "google") {
        return NextResponse.json(
          {
            message:
              "Account already exists with this email via Google. Please log in with Google or set a password.",
            type: "google_account_exists",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      );
    }

    user = await User.create({
      firstName,
      lastName,
      email,
      password,
      isVerified: true,
      provider: "credentials",
    });

    await Otp.deleteOne({ email });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    // Return success response with token and user info (including isAdmin)
    return NextResponse.json(
      {
        message: "Email verified and user registered successfully",
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          isVerified: user.isVerified,
          profileImage: user.profileImage,
          isAdmin: user.isAdmin, // <--- ADD THIS FIELD
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error verifying OTP or registering user:", error);
    if (error.code === 11000) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: error.message || "Failed to verify OTP or register user" },
      { status: 500 }
    );
  }
}
