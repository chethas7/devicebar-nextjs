// src/app/api/admin/products/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Product from "@/models/Product";
import Category from "@/models/Category"; // To validate category ID

// POST handler to create a new product
export async function POST(request: Request) {
  await dbConnect();
  // TODO: Implement admin authentication/authorization here

  try {
    const {
      name,
      description,
      price,
      category,
      images,
      stock,
      brand,
      model,
      specifications,
      isFeatured,
    } = await request.json();

    // Basic validation
    if (!name || !description || !price || !category || !stock) {
      return NextResponse.json(
        { message: "Missing required product fields" },
        { status: 400 }
      );
    }

    // Validate that the category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return NextResponse.json(
        { message: "Invalid category ID" },
        { status: 400 }
      );
    }

    // Create the new product
    const newProduct = await Product.create({
      name,
      description,
      price,
      category,
      images, // These are the URLs from Cloudinary
      stock,
      brand,
      model,
      specifications, // Array of attribute-value pairs
      isFeatured,
    });

    return NextResponse.json(
      {
        message: "Product created successfully",
        product: newProduct,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating product:", error);
    if (error.code === 11000) {
      // Duplicate key error
      return NextResponse.json(
        { message: "Product with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        message:
          error.message || "Something went wrong during product creation",
      },
      { status: 500 }
    );
  }
}

// GET handler to fetch all products
export async function GET(request: Request) {
  await dbConnect();

  try {
    const products = await Product.find({})
      .populate("category", "name slug") // Populate category details
      .populate("specifications.attribute", "name type unit") // Populate specification details
      .sort({ createdAt: -1 }); // Sort by creation date, newest first

    return NextResponse.json(
      {
        message: "Products fetched successfully",
        products,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}
