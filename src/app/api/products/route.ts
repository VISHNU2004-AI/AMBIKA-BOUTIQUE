import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const showroom = searchParams.get("showroom");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isPublished: true };

    if (category) {
      where.category = { slug: category };
    }

    if (showroom === "true") {
      where.inShowroom = true;
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { showroomOrder: "asc" },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
        collection: true,
      },
    });

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error("Products GET error", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      headline,
      description,
      fabricCare,
      details,
      basePrice,
      salePrice,
      isPublished,
      isFeatured,
      inShowroom,
      showroomOrder,
      categoryId,
      collectionId,
      frontImage,
      backImage,
      sizes, // array of { size, stock }
      color,
    } = body;

    if (!name || !basePrice || !description) {
      return NextResponse.json(
        { success: false, error: "Name, price, and description are required." },
        { status: 400 }
      );
    }

    const baseSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const existing = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        headline: headline || null,
        description,
        fabricCare: fabricCare || null,
        details: details || null,
        basePrice: parseFloat(basePrice),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        isPublished: isPublished !== false,
        isFeatured: Boolean(isFeatured),
        inShowroom: Boolean(inShowroom),
        showroomOrder: showroomOrder ? parseInt(showroomOrder, 10) : 0,
        categoryId: categoryId || null,
        collectionId: collectionId || null,
      },
    });

    // Create Front Image
    if (frontImage) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: frontImage,
          alt: `${name} - Front View`,
          isFront: true,
          isBack: false,
          displayOrder: 1,
        },
      });
    }

    // Create Back Image
    if (backImage) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: backImage,
          alt: `${name} - Back View`,
          isFront: false,
          isBack: true,
          displayOrder: 2,
        },
      });
    }

    // Create Variants
    const defaultSizes = sizes || [
      { size: "XS", stock: 5 },
      { size: "S", stock: 10 },
      { size: "M", stock: 10 },
      { size: "L", stock: 6 },
      { size: "XL", stock: 4 },
    ];

    for (const s of defaultSizes) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          size: s.size,
          color: color || "Artisanal",
          sku: `${finalSlug.toUpperCase().slice(0, 8)}-${s.size}`,
          stock: parseInt(s.stock, 10) || 5,
        },
      });
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product create error", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}
