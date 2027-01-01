import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSettingsMapCached, revalidateCatalog } from "@/lib/catalog-cache";
import { normalizeGtmId } from "@/lib/gtm";

export async function GET() {
  try {
    const map = await getSettingsMapCached();

    return NextResponse.json(
      { success: true, settings: map },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();

    for (const [key, value] of Object.entries(body)) {
      if (typeof value === "string") {
        let finalValue = value;
        if (key === "gtmContainerId") {
          const trimmed = value.trim();
          if (trimmed.length > 0) {
            const validGtm = normalizeGtmId(trimmed);
            if (!validGtm) {
              return NextResponse.json(
                {
                  success: false,
                  error:
                    "Invalid Google Tag Manager Container ID. Use format GTM-XXXXXXX.",
                },
                { status: 400 }
              );
            }
            finalValue = validGtm;
          } else {
            finalValue = "";
          }
        }

        await prisma.storeSetting.upsert({
          where: { key },
          update: { value: finalValue },
          create: { key, value: finalValue },
        });
      }
    }

    revalidateCatalog();

    return NextResponse.json({ success: true, message: "Settings saved" });
  } catch (error) {
    console.error("Settings update failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to save settings" },
      { status: 500 }
    );
  }
}
