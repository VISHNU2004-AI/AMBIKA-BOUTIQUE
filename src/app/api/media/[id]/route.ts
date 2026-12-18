import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      select: { mimeType: true, data: true },
    });

    if (!asset) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const buffer = Buffer.from(asset.data, "base64");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(buffer.length),
        "Cache-Control":
          "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Media serve error:", error);
    return new NextResponse("Failed to load image", { status: 500 });
  }
}
