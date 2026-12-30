import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/catalog-cache";
import { generateOrderNumber, generateTrackingNumber } from "@/lib/codes";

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
      paymentScreenshotUrl,
      paymentUtr,
    } = body;

    const normalizedMethod = paymentMethod === "COD" ? "COD" : "UPI";
    const safeScreenshotUrl =
      typeof paymentScreenshotUrl === "string" &&
      paymentScreenshotUrl.trim().length > 0 &&
      (paymentScreenshotUrl.trim().startsWith("/api/media/") ||
        paymentScreenshotUrl.trim().startsWith("/images/") ||
        paymentScreenshotUrl.trim().startsWith("https://") ||
        paymentScreenshotUrl.trim().startsWith("http://"))
        ? paymentScreenshotUrl.trim()
        : null;
    const safePaymentUtr =
      typeof paymentUtr === "string" && paymentUtr.trim().length > 0
        ? paymentUtr.trim().slice(0, 80)
        : null;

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
        productCode: dbVariant.product.productCode || null,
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
    const upiQrSetting = await prisma.storeSetting.findUnique({
      where: { key: "upiQrImageUrl" },
    });

    if (
      normalizedMethod === "UPI" &&
      upiQrSetting?.value?.trim() &&
      !safeScreenshotUrl
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Please upload your UPI payment screenshot before completing the order.",
        },
        { status: 400 }
      );
    }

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

    const formattedAddress = `${shippingAddress.addressLine1}${
      shippingAddress.addressLine2 ? `, ${shippingAddress.addressLine2}` : ""
    }, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}, ${
      shippingAddress.country || "India"
    }`;

    // 6. Atomic transaction with auto-generated sequential order number (retry on collision)
    let order = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        order = await prisma.$transaction(async (tx) => {
          const orderNumber = await generateOrderNumber(tx, attempt);
          const trackingNumber = generateTrackingNumber(orderNumber);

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

          return tx.order.create({
            data: {
              orderNumber,
              customerName: customerName.trim(),
              customerEmail: customerEmail.trim(),
              customerPhone: customerPhone.trim(),
              shippingAddress: formattedAddress,
              subtotal,
              shippingFee,
              discountAmount,
              totalAmount,
              paymentMethod: normalizedMethod,
              paymentStatus: "PENDING",
              paymentScreenshotUrl:
                normalizedMethod === "UPI" ? safeScreenshotUrl : null,
              paymentUtr: normalizedMethod === "UPI" ? safePaymentUtr : null,
              orderStatus: "CONFIRMED",
              trackingNumber,
              trackingCourier: "BlueDart Express",
              notes: body.notes?.trim() || null,
              items: {
                create: orderItemsToCreate,
              },
            },
          });
        });
        break;
      } catch (err) {
        const isUniqueErr =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code?: string }).code === "P2002";
        if (isUniqueErr && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    if (!order) {
      throw new Error("ORDER_NUMBER_GENERATION_FAILED");
    }

    revalidateCatalog();

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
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

    return NextResponse.json(
      { success: true, orders },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Fetch orders failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
