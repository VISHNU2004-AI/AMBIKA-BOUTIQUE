import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const [productCount, orderCount] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
    ]);

    const dbUrl =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.POSTGRES_URL ||
      process.env.STORAGE_POSTGRES_URL ||
      "";
    const isVercel = process.env.VERCEL === "1";
    const isPostgres =
      dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");
    const isSqlite = !isPostgres;
    const isEphemeralVercelDb = isVercel && isSqlite;

    const hasCloudinary = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
        process.env.CLOUDINARY_API_KEY?.trim() &&
        process.env.CLOUDINARY_API_SECRET?.trim()
    );

    return NextResponse.json(
      {
        success: true,
        isVercel,
        isEphemeralVercelDb,
        storageMode: hasCloudinary
          ? "cloudinary"
          : isVercel
          ? "inline"
          : "local",
        productCount,
        orderCount,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Admin health check failed:", error);
    return NextResponse.json(
      { success: false, error: "Database health check failed" },
      { status: 500 }
    );
  }
}
