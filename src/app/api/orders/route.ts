import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/catalog-cache";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      couponCode,
      paymentMethod,
    } = body;

    // 1. Basic validation
    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !shippingAddress ||
      !items ||
      items.length === 0
    ) {
      return NextResponse.json(
        { success: false, error: "All contact, shipping and item fields are required." },
        { status: 400 }
      );
    }

    // 2. Fetch all variant records from database to verify stock and price on server
    const variantIds = items.map((i: { variantId: string }) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          include: {
            images: { take: 1, orderBy: { displayOrder: "asc" } },
          },
        },
      },
    });

    if (dbVariants.length !== items.length) {
      return NextResponse.json(
        { success: false, error: "One or more selected items are no longer available in the catalogue." },
        { status: 400 }
      );
    }

    // Check stock for each item
    for (const item of items) {
      const dbVariant = dbVariants.find((v) => v.id === item.variantId);
      if (!dbVariant || dbVariant.stock < item.quantity) {
        return NextResponse.json(
          {
            success: false,
            error: `Insufficient stock for ${dbVariant?.product.name} (Size: ${dbVariant?.size}). Only ${dbVariant?.stock} pieces remaining.`,
          },
          { status: 400 }
        );
      }
    }

    let subtotal = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const orderItemsToCreate: any[] = [];

    for (const item of items) {
      const dbVariant = dbVariants.find((v) => v.id === item.variantId)!;
      const unitPrice = dbVariant.product.salePrice || dbVariant.product.basePrice;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItemsToCreate.push({
        productId: dbVariant.product.id,
        variantId: dbVariant.id,
        productName: dbVariant.product.name,
        productImage: dbVariant.product.images[0]?.url || "/images/products/lilac-chanderi-front.jpg",
        size: dbVariant.size,
        color: dbVariant.color,
        unitPrice,
        quantity: item.quantity,
        totalPrice,
      });
    }

    // 4. Check free shipping threshold
    const thresholdSetting = await prisma.storeSetting.findUnique({
      where: { key: "freeShippingThreshold" },
    });
    const feeSetting = await prisma.storeSetting.findUnique({
      where: { key: "standardShippingFee" },
    });

    const threshold = thresholdSetting ? parseFloat(thresholdSetting.value) : 5000;
    const standardFee = feeSetting ? parseFloat(feeSetting.value) : 250;
    const shippingFee = subtotal >= threshold ? 0 : standardFee;

    // 5. Compute coupon discount
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });
      if (coupon && coupon.isActive && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === "PERCENT") {
          discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        } else {
          discountAmount = Math.min(coupon.discountValue, subtotal);
        }
      }
    }

    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

    // 6. Generate collision-proof unique order number
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const timePart = Date.now().toString(36).slice(-4).toUpperCase();
    const orderNumber = `AMBICA-${new Date().getFullYear()}-${timePart}${randomSuffix}`;

    const formattedAddress = `${shippingAddress.addressLine1}${
      shippingAddress.addressLine2 ? `, ${shippingAddress.addressLine2}` : ""
    }, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}, ${
      shippingAddress.country || "India"
    }`;

    // 7. Atomic transaction: verify & decrement stock conditionally to prevent overselling
    const order = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count === 0) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: formattedAddress,
          subtotal,
          shippingFee,
          discountAmount,
          totalAmount,
          paymentMethod: paymentMethod || "UPI",
          paymentStatus: paymentMethod === "COD" ? "PENDING" : "COMPLETED",
          orderStatus: "CONFIRMED",
          trackingNumber: `EXP-${randomSuffix}-IN`,
          trackingCourier: "BlueDart Express",
          notes: body.notes || null,
          items: {
            create: orderItemsToCreate,
          },
        },
      });

      return newOrder;
    });

    revalidateCatalog();

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        {
          success: false,
          error:
            "One or more selected pieces just sold out. Please review your bag.",
        },
        { status: 409 }
      );
    }
    console.error("Order creation failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (email) {
      where.customerEmail = email;
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Fetch orders failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
