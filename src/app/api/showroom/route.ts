import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/catalog-cache";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { inShowroom: true },
      orderBy: { showroomOrder: "asc" },
      include: {
        images: true,
        variants: true,
      },
    });

    const tickerSetting = await prisma.storeSetting.findUnique({
      where: { key: "neonTickerText" },
    });
    const speedSetting = await prisma.storeSetting.findUnique({
      where: { key: "tickerSpeed" },
    });
    const activeSetting = await prisma.storeSetting.findUnique({
      where: { key: "tickerActive" },
    });

    return NextResponse.json({
      success: true,
      products,
      settings: {
        neonTickerText: tickerSetting?.value,
        tickerSpeed: speedSetting?.value,
        tickerActive: activeSetting?.value === "true",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch showroom" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { items, tickerText, tickerSpeed, tickerActive } = body;

    // Update showroom ordering if provided
    if (items && Array.isArray(items)) {
      for (const item of items) {
        await prisma.product.update({
          where: { id: item.id },
          data: {
            showroomOrder: item.order,
            inShowroom: item.inShowroom,
          },
        });
      }
    }

    // Update ticker settings
    if (tickerText !== undefined) {
      await prisma.storeSetting.upsert({
        where: { key: "neonTickerText" },
        update: { value: tickerText },
        create: {
          key: "neonTickerText",
          value: tickerText,
          description: "Neon marquee messages",
        },
      });
    }

    if (tickerSpeed !== undefined) {
      await prisma.storeSetting.upsert({
        where: { key: "tickerSpeed" },
        update: { value: String(tickerSpeed) },
        create: {
          key: "tickerSpeed",
          value: String(tickerSpeed),
          description: "Ticker speed in seconds",
        },
      });
    }

    if (tickerActive !== undefined) {
      await prisma.storeSetting.upsert({
        where: { key: "tickerActive" },
        update: { value: String(tickerActive) },
        create: {
          key: "tickerActive",
          value: String(tickerActive),
          description: "Show or hide neon ticker",
        },
      });
    }

    revalidateCatalog();

    return NextResponse.json({ success: true, message: "Showroom updated" });
  } catch (error) {
    console.error("Showroom update failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update showroom" },
      { status: 500 }
    );
  }
}
