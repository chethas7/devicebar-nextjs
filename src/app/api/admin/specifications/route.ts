// src/app/api/admin/specifications/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Specification from "@/models/Specification"; // Adjust path if needed
import Category from "@/models/Category"; // To validate category ID

// POST handler to create a new specification
export async function POST(request: Request) {
  await dbConnect();

  // TODO: Implement admin authentication/authorization here later

  try {
    const { name, categoryId, type, possibleValues, unit, description, slug } =
      await request.json();

    if (!name || !categoryId || !type) {
      return NextResponse.json(
        { message: "Name, category, and type are required" },
        { status: 400 }
      );
    }

    // Validate categoryId
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return NextResponse.json(
        { message: "Invalid category ID" },
        { status: 400 }
      );
    }

    // Handle possibleValues based on type
    if (
      type === "enum" &&
      (!possibleValues ||
        !Array.isArray(possibleValues) ||
        possibleValues.length === 0)
    ) {
      return NextResponse.json(
        {
          message:
            'For "enum" type, possibleValues array is required and cannot be empty',
        },
        { status: 400 }
      );
    }
    if (type !== "enum" && possibleValues) {
      return NextResponse.json(
        { message: 'possibleValues should only be provided for "enum" type' },
        { status: 400 }
      );
    }

    const newSpecification = await Specification.create({
      name,
      slug, // If slug is not provided, pre-save hook will generate it
      category: categoryId,
      type,
      possibleValues: type === "enum" ? possibleValues : undefined, // Only save if type is enum
      unit,
      description,
    });

    return NextResponse.json(
      {
        message: "Specification created successfully",
        specification: newSpecification,
      },
      { status: 201 } // 201 Created
    );
  } catch (error: any) {
    console.error("Error creating specification:", error);
    if (error.code === 11000) {
      // Duplicate key error (name/slug unique per category)
      return NextResponse.json(
        {
          message:
            "Specification with this name or slug already exists for this category",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        message:
          error.message || "Something went wrong during specification creation",
      },
      { status: 500 }
    );
  }
}

// GET handler to fetch specifications
export async function GET(request: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId"); // Optional: filter by category

    let query: any = {};
    if (categoryId) {
      // Validate categoryId format if needed
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return NextResponse.json(
          { message: "Invalid category ID format" },
          { status: 400 }
        );
      }
      query.category = categoryId;
    }

    // Find specifications, populate category details
    const specifications = await Specification.find(query)
      .populate("category", "name slug") // Populate only name and slug of the category
      .sort({ name: 1 }); // Sort alphabetically by name

    return NextResponse.json(
      {
        message: "Specifications fetched successfully",
        specifications,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching specifications:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch specifications" },
      { status: 500 }
    );
  }
}
