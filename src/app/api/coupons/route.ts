import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      { success: true, coupons },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Coupons GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load coupons" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();

    if (!code) {
      return NextResponse.json(
        { success: false, error: "Coupon code is required" },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired coupon code" },
        { status: 404 }
      );
    }

    if (subtotal < coupon.minOrderValue) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum bag value of ₹${coupon.minOrderValue.toLocaleString("en-IN")} required for this coupon`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderValue: coupon.minOrderValue,
      },
    });
  } catch (error) {
    console.error("Coupon validation error", error);
    return NextResponse.json(
      { success: false, error: "Server error validating coupon" },
      { status: 500 }
    );
  }
}
