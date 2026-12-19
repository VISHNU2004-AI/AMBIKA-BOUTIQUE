import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPublishedProducts, revalidateCatalog } from "@/lib/catalog-cache";
import { normalizeImageUrl } from "@/lib/media";
import { generateProductCode } from "@/lib/codes";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || undefined;
    const showroom = searchParams.get("showroom") === "true";
    const includeUnpublished = searchParams.get("includeUnpublished") === "true";
    const search = searchParams.get("search")?.trim();

    if (!includeUnpublished && !search) {
      const products = await getPublishedProducts(category, showroom);
      return NextResponse.json(
        { success: true, products },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (!includeUnpublished) {
      where.isPublished = true;
    }

    if (category) {
      where.category = { slug: category };
    }

    if (showroom) {
      where.inShowroom = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
        { productCode: { contains: search } },
        { headline: { contains: search } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: [{ showroomOrder: "asc" }, { createdAt: "desc" }],
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
        collection: true,
      },
    });

    return NextResponse.json(
      { success: true, products },
      { headers: { "Cache-Control": "no-store" } }
    );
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
      sizes,
      color,
    } = body;

    if (!name?.trim() || !basePrice || !description?.trim()) {
      return NextResponse.json(
        { success: false, error: "Name, price, and description are required." },
        { status: 400 }
      );
    }

    const parsedBasePrice = parseFloat(basePrice);
    if (Number.isNaN(parsedBasePrice) || parsedBasePrice <= 0) {
      return NextResponse.json(
        { success: false, error: "Base price must be a valid positive amount." },
        { status: 400 }
      );
    }

    const rawSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const baseSlug = rawSlug || `product-${Date.now().toString(36)}`;

    const existing = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const normalizedFront = await normalizeImageUrl(frontImage);
    const normalizedBack = await normalizeImageUrl(backImage);

    const defaultSizes: { size: string; stock: number }[] =
      Array.isArray(sizes) && sizes.length > 0
        ? sizes
        : [
            { size: "XS", stock: 5 },
            { size: "S", stock: 10 },
            { size: "M", stock: 10 },
            { size: "L", stock: 6 },
            { size: "XL", stock: 4 },
          ];

    const skuPrefix =
      finalSlug
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 8) || "ENDI";
    const uniqueSuffix = Date.now().toString(36).slice(-4).toUpperCase();

    const product = await prisma.$transaction(async (tx) => {
      const categoryRecord = categoryId
        ? await tx.category.findUnique({
            where: { id: categoryId },
            select: { slug: true, name: true },
          })
        : null;

      const productCode = await generateProductCode(
        tx,
        categoryRecord?.slug,
        categoryRecord?.name
      );

      const created = await tx.product.create({
        data: {
          productCode,
          name: name.trim(),
          slug: finalSlug,
          headline: headline?.trim() || null,
          description: description.trim(),
          fabricCare: fabricCare?.trim() || null,
          details: details || null,
          basePrice: parsedBasePrice,
          salePrice: salePrice ? parseFloat(salePrice) : null,
          isPublished: isPublished !== false,
          isFeatured: Boolean(isFeatured),
          inShowroom: Boolean(inShowroom),
          showroomOrder: showroomOrder ? parseInt(showroomOrder, 10) : 0,
          categoryId: categoryId || null,
          collectionId: collectionId || null,
        },
      });

      if (normalizedFront) {
        await tx.productImage.create({
          data: {
            productId: created.id,
            url: normalizedFront,
            alt: `${name.trim()} - Front View`,
            isFront: true,
            isBack: false,
            displayOrder: 1,
          },
        });
      }

      if (normalizedBack) {
        await tx.productImage.create({
          data: {
            productId: created.id,
            url: normalizedBack,
            alt: `${name.trim()} - Back View`,
            isFront: false,
            isBack: true,
            displayOrder: 2,
          },
        });
      }

      for (const s of defaultSizes) {
        const parsedStock = parseInt(String(s.stock), 10);
        await tx.productVariant.create({
          data: {
            productId: created.id,
            size: s.size,
            color: color?.trim() || "Artisanal",
            sku: `${skuPrefix}-${s.size}-${uniqueSuffix}`,
            stock: Number.isNaN(parsedStock) ? 5 : Math.max(0, parsedStock),
          },
        });
      }

      return tx.product.findUnique({
        where: { id: created.id },
        include: {
          images: { orderBy: { displayOrder: "asc" } },
          variants: { orderBy: { size: "asc" } },
          category: true,
          collection: true,
        },
      });
    });

    revalidateCatalog();

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product create error", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}
