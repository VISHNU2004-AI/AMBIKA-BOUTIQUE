import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const variants = await prisma.productVariant.findMany({
      orderBy: [{ product: { name: "asc" } }, { size: "asc" }],
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            basePrice: true,
            images: { take: 1, orderBy: { displayOrder: "asc" } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, variants });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to load inventory" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const { variantId, stock } = await req.json();

    if (!variantId || stock === undefined) {
      return NextResponse.json(
        { success: false, error: "variantId and stock are required" },
        { status: 400 }
      );
    }

    const updated = await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: Math.max(0, parseInt(stock, 10)) },
    });

    revalidatePath("/", "layout");

    return NextResponse.json({ success: true, variant: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update variant stock" },
      { status: 500 }
    );
  }
}
