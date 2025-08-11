// src/app/api/auth/send-otp/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Otp from "@/models/Otp";
import User from "@/models/User";
import nodemailer from "nodemailer";

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_FROM =
  process.env.EMAIL_FROM || "DeviceBar <no-reply@devicebar.com>";

if (!EMAIL_USER || !EMAIL_PASS) {
  throw new Error(
    "EMAIL_USER and EMAIL_PASS environment variables are not defined for Nodemailer."
  );
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { firstName, lastName, email, password } = await request.json();

    if (!email || !firstName || !lastName || !password) {
      return NextResponse.json(
        { message: "All fields are required to send OTP" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.provider === "google") {
        return NextResponse.json(
          {
            message:
              "Account already exists with this email via Google. Please log in with Google.",
            type: "google_account_exists",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }

    const otpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.findOneAndUpdate(
      { email },
      // CRITICAL: Ensure firstName, lastName, and password are explicitly included here
      { otp: otpCode, expiresAt, firstName, lastName, password },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: "DeviceBar: Your Email Verification OTP",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2>Email Verification for DeviceBar</h2>
          <p>Hello ${firstName},</p>
          <p>Thank you for signing up with DeviceBar! To complete your registration, please use the following One-Time Password (OTP):</p>
          <h3 style="color: #007bff; font-size: 24px; text-align: center; margin: 20px 0; padding: 10px; border: 1px solid #eee; border-radius: 5px;">${otpCode}</h3>
          <p>This OTP is valid for <b>5 minutes</b>. Please do not share this code with anyone.</p>
          <p>If you did not request this, please ignore this email.</p>
          <p>Best regards,<br>The DeviceBar Team</p>
        </div>
      `,
    });

    return NextResponse.json(
      { message: "OTP sent to your email" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error sending OTP:", error);
    return NextResponse.json(
      { message: error.message || "Failed to send OTP" },
      { status: 500 }
    );
  }
}
