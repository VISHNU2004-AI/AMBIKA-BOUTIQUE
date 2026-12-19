import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/catalog-cache";
import { normalizeImageUrl } from "@/lib/media";
import { generateProductCode } from "@/lib/codes";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
        collection: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json(
      { success: false, error: "Server error fetching product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    let finalSlug = body.slug?.trim() || existing.slug;
    if (finalSlug !== existing.slug) {
      finalSlug = finalSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      const conflict = await prisma.product.findFirst({
        where: { slug: finalSlug, NOT: { id } },
        select: { id: true },
      });
      if (conflict) {
        finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
      }
    }

    const normalizedFront =
      body.frontImage !== undefined
        ? await normalizeImageUrl(body.frontImage)
        : undefined;
    const normalizedBack =
      body.backImage !== undefined
        ? await normalizeImageUrl(body.backImage)
        : undefined;

    const product = await prisma.$transaction(async (tx) => {
      let assignedProductCode = existing.productCode;
      if (!assignedProductCode) {
        const targetCategoryId =
          body.categoryId !== undefined
            ? body.categoryId || null
            : existing.categoryId;
        const categoryRecord = targetCategoryId
          ? await tx.category.findUnique({
              where: { id: targetCategoryId },
              select: { slug: true, name: true },
            })
          : null;
        assignedProductCode = await generateProductCode(
          tx,
          categoryRecord?.slug,
          categoryRecord?.name
        );
      }

      const updated = await tx.product.update({
        where: { id },
        data: {
          productCode: assignedProductCode,
          name: body.name !== undefined ? body.name.trim() : undefined,
          slug: finalSlug,
          headline:
            body.headline !== undefined
              ? body.headline?.trim() || null
              : undefined,
          description:
            body.description !== undefined
              ? body.description.trim()
              : undefined,
          fabricCare:
            body.fabricCare !== undefined
              ? body.fabricCare?.trim() || null
              : undefined,
          details: body.details,
          basePrice:
            body.basePrice !== undefined
              ? parseFloat(body.basePrice)
              : undefined,
          salePrice:
            body.salePrice !== undefined
              ? body.salePrice
                ? parseFloat(body.salePrice)
                : null
              : undefined,
          isPublished:
            body.isPublished !== undefined ? Boolean(body.isPublished) : undefined,
          isFeatured:
            body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
          inShowroom:
            body.inShowroom !== undefined ? Boolean(body.inShowroom) : undefined,
          showroomOrder:
            body.showroomOrder !== undefined
              ? parseInt(body.showroomOrder, 10)
              : undefined,
          categoryId:
            body.categoryId !== undefined ? body.categoryId || null : undefined,
          collectionId:
            body.collectionId !== undefined
              ? body.collectionId || null
              : undefined,
        },
      });

      if (normalizedFront !== undefined) {
        await tx.productImage.deleteMany({
          where: { productId: id, isFront: true },
        });
        if (normalizedFront) {
          await tx.productImage.create({
            data: {
              productId: id,
              url: normalizedFront,
              alt: `${updated.name} - Front View`,
              isFront: true,
              isBack: false,
              displayOrder: 0,
            },
          });
        }
      }

      if (normalizedBack !== undefined) {
        await tx.productImage.deleteMany({
          where: { productId: id, isBack: true },
        });
        if (normalizedBack) {
          await tx.productImage.create({
            data: {
              productId: id,
              url: normalizedBack,
              alt: `${updated.name} - Back View`,
              isFront: false,
              isBack: true,
              displayOrder: 1,
            },
          });
        }
      }

      if (Array.isArray(body.sizes)) {
        const skuPrefix =
          finalSlug
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 8) || "ENDI";
        const suffix = id.slice(-4).toUpperCase();

        for (const s of body.sizes as { size: string; stock: number }[]) {
          const stockVal = Math.max(0, parseInt(String(s.stock), 10) || 0);
          const match = existing.variants.find((v) => v.size === s.size);
          if (match) {
            await tx.productVariant.update({
              where: { id: match.id },
              data: {
                stock: stockVal,
                ...(body.color ? { color: body.color.trim() } : {}),
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                size: s.size,
                color: body.color?.trim() || existing.variants[0]?.color || "Artisanal",
                sku: `${skuPrefix}-${s.size}-${suffix}-${Date.now().toString(36).slice(-3).toUpperCase()}`,
                stock: stockVal,
              },
            });
          }
        }
      }

      return tx.product.findUnique({
        where: { id },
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
    console.error("Update product failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = {};
    if (typeof body.isPublished === "boolean") data.isPublished = body.isPublished;
    if (typeof body.inShowroom === "boolean") data.inShowroom = body.inShowroom;
    if (typeof body.isFeatured === "boolean") data.isFeatured = body.isFeatured;

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    revalidateCatalog();

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Patch product failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product status" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: { select: { id: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    const variantIds = existing.variants.map((v) => v.id);

    await prisma.$transaction(async (tx) => {
      // Unlink historical OrderItem references while preserving order snapshots
      await tx.orderItem.updateMany({
        where: {
          OR: [
            { productId: id },
            ...(variantIds.length > 0
              ? [{ variantId: { in: variantIds } }]
              : []),
          ],
        },
        data: {
          productId: null,
          variantId: null,
        },
      });

      await tx.product.delete({
        where: { id },
      });
    });

    revalidateCatalog();

    return NextResponse.json({
      success: true,
      message: "Product permanently removed from catalogue",
    });
  } catch (error) {
    console.error("Delete product failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product from database" },
      { status: 500 }
    );
  }
}
