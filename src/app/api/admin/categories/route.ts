// src/app/api/admin/categories/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Category from "@/models/Category"; // Adjust path if needed

// POST handler to create a new category
export async function POST(request: Request) {
  await dbConnect();

  // TODO: Implement admin authentication/authorization here later
  // For now, anyone can create categories.

  try {
    const { name, description, slug } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: "Category name is required" },
        { status: 400 }
      );
    }

    const newCategory = await Category.create({ name, description, slug });

    return NextResponse.json(
      {
        message: "Category created successfully",
        category: newCategory,
      },
      { status: 201 } // 201 Created
    );
  } catch (error: any) {
    console.error("Error creating category:", error);
    if (error.code === 11000) {
      // Duplicate key error
      return NextResponse.json(
        { message: "Category with this name or slug already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        message:
          error.message || "Something went wrong during category creation",
      },
      { status: 500 }
    );
  }
}

// GET handler to fetch all categories
export async function GET() {
  await dbConnect();

  try {
    const categories = await Category.find({}).sort({ name: 1 }); // Sort alphabetically by name

    return NextResponse.json(
      {
        message: "Categories fetched successfully",
        categories,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
