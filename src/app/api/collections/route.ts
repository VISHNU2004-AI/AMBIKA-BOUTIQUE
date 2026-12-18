import { NextResponse } from "next/server";
import { getCollectionsCached } from "@/lib/catalog-cache";

export async function GET() {
  try {
    const collections = await getCollectionsCached();

    return NextResponse.json(
      { success: true, collections },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Collections GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch collections" },
      { status: 500 }
    );
  }
}
