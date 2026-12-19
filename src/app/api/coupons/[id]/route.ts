import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (body.discountValue !== undefined) {
      const val = parseFloat(String(body.discountValue));
      if (!Number.isNaN(val) && val > 0) data.discountValue = val;
    }
    if (body.minOrderValue !== undefined) {
      const min = parseFloat(String(body.minOrderValue));
      if (!Number.isNaN(min) && min >= 0) data.minOrderValue = min;
    }

    const coupon = await prisma.coupon.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, coupon });
  } catch (error) {
    console.error("Coupon update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update coupon." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.coupon.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Coupon deleted.",
    });
  } catch (error) {
    console.error("Coupon delete error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete coupon." },
      { status: 500 }
    );
  }
}
