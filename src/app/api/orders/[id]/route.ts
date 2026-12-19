import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ORDER_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "@/lib/format";

const ALLOWED_ORDER_STATUSES = new Set<string>(ORDER_STATUS_OPTIONS);
const ALLOWED_PAYMENT_STATUSES = new Set<string>(PAYMENT_STATUS_OPTIONS);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, order },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Order fetch failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch order" },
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

    if (
      body.orderStatus !== undefined &&
      !ALLOWED_ORDER_STATUSES.has(String(body.orderStatus).toUpperCase())
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid order status." },
        { status: 400 }
      );
    }

    if (
      body.paymentStatus !== undefined &&
      !ALLOWED_PAYMENT_STATUSES.has(String(body.paymentStatus).toUpperCase())
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid payment status." },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = {};
    if (body.orderStatus !== undefined) {
      data.orderStatus = String(body.orderStatus).toUpperCase();
    }
    if (body.paymentStatus !== undefined) {
      data.paymentStatus = String(body.paymentStatus).toUpperCase();
    }
    if (body.trackingNumber !== undefined) {
      data.trackingNumber = body.trackingNumber?.trim() || null;
    }
    if (body.trackingCourier !== undefined) {
      data.trackingCourier = body.trackingCourier?.trim() || null;
    }
    if (body.notes !== undefined) {
      data.notes = body.notes?.trim() || null;
    }

    const order = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });

    return NextResponse.json({ success: true, order });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;
    if (code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Order not found." },
        { status: 404 }
      );
    }
    console.error("Order patch failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order" },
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
    await prisma.order.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Order removed from ledger.",
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;
    if (code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Order not found." },
        { status: 404 }
      );
    }
    console.error("Order delete failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete order" },
      { status: 500 }
    );
  }
}
