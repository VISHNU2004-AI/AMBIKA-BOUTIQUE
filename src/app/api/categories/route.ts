import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCategoriesCached, revalidateCatalog } from "@/lib/catalog-cache";

export async function GET() {
  try {
    const categories = await getCategoriesCached();

    return NextResponse.json(
      { success: true, categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Categories GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, slug, description, displayOrder } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Category name is required" },
        { status: 400 }
      );
    }

    const finalSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const category = await prisma.category.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        displayOrder: displayOrder ? parseInt(displayOrder, 10) : 0,
      },
    });

    revalidateCatalog();

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Categories POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category" },
      { status: 500 }
    );
  }
}
