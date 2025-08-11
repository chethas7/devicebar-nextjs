// src/app/api/admin/seed/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Category from "@/models/Category";
import Specification from "@/models/Specification";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function GET() {
  await dbConnect();

  try {
    // Clear all collections first to prevent duplicates
    await Category.deleteMany({});
    await Specification.deleteMany({});
    await Product.deleteMany({});

    // 1. Seed Categories
    const categories = await Category.insertMany([
      { name: "CPUs", slug: "cpus" },
      { name: "Graphics Cards", slug: "graphics-cards" },
      { name: "SSDs", slug: "ssds" },
      { name: "RAM", slug: "ram" },
      { name: "PSUs", slug: "psus" },
      { name: "Cabinets", slug: "cabinets" },
    ]);
    const cpuCategory = categories.find((c) => c.name === "CPUs");
    const gpuCategory = categories.find((c) => c.name === "Graphics Cards");

    // 2. Seed Specifications
    const specifications = await Specification.insertMany([
      // CPU Specs
      {
        name: "Cores",
        slug: "cores",
        category: cpuCategory?._id,
        type: "number",
        unit: "Cores",
      },
      {
        name: "Threads",
        slug: "threads",
        category: cpuCategory?._id,
        type: "number",
        unit: "Threads",
      },
      {
        name: "Base Clock",
        slug: "base-clock",
        category: cpuCategory?._id,
        type: "number",
        unit: "GHz",
      },
      {
        name: "Boost Clock",
        slug: "boost-clock",
        category: cpuCategory?._id,
        type: "number",
        unit: "GHz",
      },
      {
        name: "L3 Cache",
        slug: "l3-cache",
        category: cpuCategory?._id,
        type: "number",
        unit: "MB",
      },

      // GPU Specs
      {
        name: "VRAM",
        slug: "vram",
        category: gpuCategory?._id,
        type: "number",
        unit: "GB",
      },
      {
        name: "Ray Tracing Support",
        slug: "ray-tracing-support",
        category: gpuCategory?._id,
        type: "boolean",
      },
      {
        name: "DLSS/FSR Support",
        slug: "dlss-fsr-support",
        category: gpuCategory?._id,
        type: "enum",
        possibleValues: ["DLSS", "FSR", "None"],
      },
      {
        name: "Memory Type",
        slug: "memory-type",
        category: gpuCategory?._id,
        type: "enum",
        possibleValues: ["GDDR6", "GDDR6X"],
      },
    ]);
    const coresSpec = specifications.find((s) => s.slug === "cores");
    const vramSpec = specifications.find((s) => s.slug === "vram");

    // 3. Seed Products
    await Product.insertMany([
      // CPU Product
      {
        name: "Intel Core i9-13900K",
        slug: "intel-core-i9-13900k",
        description:
          "The flagship Intel CPU for high-performance gaming and content creation.",
        price: 589.99,
        category: cpuCategory?._id,
        images: ["https://placehold.co/600x400/222831/EEEEEE?text=i9-13900K"],
        stock: 50,
        brand: "Intel",
        model: "i9-13900K",
        specifications: [
          { attribute: coresSpec?._id, value: 24 },
          {
            attribute: specifications.find((s) => s.slug === "threads")?._id,
            value: 32,
          },
          {
            attribute: specifications.find((s) => s.slug === "base-clock")?._id,
            value: 3.0,
          },
          {
            attribute: specifications.find((s) => s.slug === "boost-clock")
              ?._id,
            value: 5.8,
          },
          {
            attribute: specifications.find((s) => s.slug === "l3-cache")?._id,
            value: 36,
          },
        ],
        isFeatured: true,
      },
      // GPU Product
      {
        name: "NVIDIA GeForce RTX 4070 Ti",
        slug: "nvidia-geforce-rtx-4070-ti",
        description:
          "A powerful GPU for high-refresh-rate gaming at 1440p and beyond.",
        price: 799.99,
        category: gpuCategory?._id,
        images: ["https://placehold.co/600x400/007bff/FFFFFF?text=RTX+4070Ti"],
        stock: 25,
        brand: "NVIDIA",
        model: "RTX 4070 Ti",
        specifications: [
          { attribute: vramSpec?._id, value: 12 },
          {
            attribute: specifications.find(
              (s) => s.slug === "ray-tracing-support"
            )?._id,
            value: true,
          },
          {
            attribute: specifications.find((s) => s.slug === "dlss-fsr-support")
              ?._id,
            value: "DLSS",
          },
          {
            attribute: specifications.find((s) => s.slug === "memory-type")
              ?._id,
            value: "GDDR6X",
          },
        ],
        isFeatured: true,
      },
    ]);

    return NextResponse.json(
      {
        message:
          "Database seeded successfully with categories, specifications, and products!",
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error seeding database:", error);
    return NextResponse.json(
      { message: error.message || "Failed to seed database" },
      { status: 500 }
    );
  }
}
