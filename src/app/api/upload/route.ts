import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import crypto from "crypto";
import path from "path";
import prisma from "@/lib/prisma";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

const VALID_MIME_TYPES = new Set(Object.values(MIME_BY_EXT));

function resolveMimeType(file: File): string {
  const declared = file.type?.toLowerCase().trim();
  if (declared === "image/jpg") return "image/jpeg";
  if (declared && VALID_MIME_TYPES.has(declared)) return declared;

  const ext = path.extname(file.name).toLowerCase();
  return MIME_BY_EXT[ext] || "";
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  cloudName: string,
  apiKey: string,
  apiSecret: string,
  folder = "endi-products"
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
  const form = new FormData();
  form.append("file", dataUri);
  form.append("folder", folder);
  form.append("timestamp", timestamp);
  form.append("api_key", apiKey);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: form }
  );

  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }

  return data.secure_url as string;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const requestedFolder = String(formData.get("folder") || "products").trim();
    const isPaymentFolder = requestedFolder === "payments";
    const localSubDir = isPaymentFolder ? "payments" : "products";
    const cloudinaryFolder = isPaymentFolder ? "endi-payments" : "endi-products";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const mimeType = resolveMimeType(file);
    if (!mimeType) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file format. Please upload JPG, PNG, WebP, or AVIF.",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length > 4 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error: "Image exceeds 4 MB limit. Please choose a smaller image.",
        },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name) || ".jpg";
    const baseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .toLowerCase();
    const fileName = `${baseName || "product"}-${Date.now()}${ext.toLowerCase()}`;

    // 1. Use Cloudinary if configured (recommended for production/Vercel)
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (cloudName && apiKey && apiSecret) {
      const url = await uploadToCloudinary(
        buffer,
        mimeType,
        cloudName,
        apiKey,
        apiSecret,
        cloudinaryFolder
      );
      return NextResponse.json({
        success: true,
        url,
        fileName,
        storage: "cloudinary",
      });
    }

    // 2. Try writing to local public/images/<folder> when filesystem is writable
    if (process.env.VERCEL !== "1") {
      try {
        const uploadDir = path.join(
          process.cwd(),
          "public",
          "images",
          localSubDir
        );
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, fileName), buffer);

        return NextResponse.json({
          success: true,
          url: `/images/${localSubDir}/${fileName}`,
          fileName,
          storage: "local",
        });
      } catch (fsErr) {
        console.warn(
          "Local filesystem write unavailable, storing in MediaAsset table:",
          fsErr
        );
      }
    }

    // 3. Serverless CDN-cached MediaAsset storage (keeps pages/JSON tiny)
    const asset = await prisma.mediaAsset.create({
      data: {
        mimeType,
        data: buffer.toString("base64"),
        size: buffer.length,
      },
      select: { id: true },
    });

    return NextResponse.json({
      success: true,
      url: `/api/media/${asset.id}`,
      fileName,
      storage: "database-cdn",
    });
  } catch (error) {
    console.error("Image upload API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image asset" },
      { status: 500 }
    );
  }
}
