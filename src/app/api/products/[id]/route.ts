import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        variants: true,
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

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug,
        headline: body.headline,
        description: body.description,
        fabricCare: body.fabricCare,
        details: body.details,
        basePrice: body.basePrice ? parseFloat(body.basePrice) : undefined,
        salePrice: body.salePrice !== undefined ? (body.salePrice ? parseFloat(body.salePrice) : null) : undefined,
        isPublished: body.isPublished,
        isFeatured: body.isFeatured,
        inShowroom: body.inShowroom,
        showroomOrder: body.showroomOrder !== undefined ? parseInt(body.showroomOrder, 10) : undefined,
        categoryId: body.categoryId !== undefined ? (body.categoryId || null) : undefined,
      },
    });

    if (body.frontImage) {
      await prisma.productImage.deleteMany({
        where: { productId: id, isFront: true },
      });
      await prisma.productImage.create({
        data: {
          productId: id,
          url: body.frontImage,
          isFront: true,
          isBack: false,
          displayOrder: 0,
        },
      });
    }

    if (body.backImage) {
      await prisma.productImage.deleteMany({
        where: { productId: id, isBack: true },
      });
      await prisma.productImage.create({
        data: {
          productId: id,
          url: body.backImage,
          isFront: false,
          isBack: true,
          displayOrder: 1,
        },
      });
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Update product failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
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
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Product archived/deleted" });
  } catch (error) {
    console.error("Delete product failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
