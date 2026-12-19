import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawCode = String(body.code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");

    if (!rawCode) {
      return NextResponse.json(
        { success: false, error: "Valid coupon code is required." },
        { status: 400 }
      );
    }

    const discountType =
      body.discountType === "FIXED" ? "FIXED" : "PERCENT";
    const discountValue = parseFloat(String(body.discountValue));
    const minOrderValue = parseFloat(String(body.minOrderValue || "0"));

    if (Number.isNaN(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { success: false, error: "Discount value must be greater than zero." },
        { status: 400 }
      );
    }

    if (discountType === "PERCENT" && discountValue > 90) {
      return NextResponse.json(
        { success: false, error: "Percentage discount cannot exceed 90%." },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: rawCode,
        discountType,
        discountValue,
        minOrderValue: Number.isNaN(minOrderValue) ? 0 : Math.max(0, minOrderValue),
        isActive: body.isActive !== false,
      },
    });

    return NextResponse.json({ success: true, coupon });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;
    if (code === "P2002") {
      return NextResponse.json(
        { success: false, error: "A coupon with this code already exists." },
        { status: 409 }
      );
    }
    console.error("Coupon create error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create coupon." },
      { status: 500 }
    );
  }
}
