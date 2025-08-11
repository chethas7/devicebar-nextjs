// src/app/api/products/[slug]/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  await dbConnect();

  const { slug } = params;

  if (!slug) {
    return NextResponse.json(
      { message: "Product slug is required" },
      { status: 400 }
    );
  }

  try {
    const product = await Product.findOne({ slug })
      .populate("category", "name slug")
      .populate("specifications.attribute", "name type unit")
      .lean(); // .lean() returns a plain JavaScript object, which is faster for reads

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    // TODO: We'll add logic to fetch reviews separately here later
    // const reviews = await Review.find({ product: product._id }).populate('user', 'firstName lastName profileImage');
    // product.reviews = reviews;

    return NextResponse.json({ product }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching product by slug:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch product" },
      { status: 500 }
    );
  }
}
