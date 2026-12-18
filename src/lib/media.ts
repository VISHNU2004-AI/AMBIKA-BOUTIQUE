import prisma from "@/lib/prisma";

const DATA_URI_REGEX = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/;

/**
 * If a URL is an inline base64 data URI, persists it in MediaAsset
 * and returns a short, CDN-cacheable `/api/media/<id>` URL so pages
 * and API payloads stay tiny and fast.
 */
export async function normalizeImageUrl(url?: string | null): Promise<string> {
  if (!url) return "";
  const trimmed = url.trim();
  const match = DATA_URI_REGEX.exec(trimmed);
  if (!match) return trimmed;

  const mimeType = match[1];
  const base64Data = match[2];
  const byteSize = Math.floor((base64Data.length * 3) / 4);

  const asset = await prisma.mediaAsset.create({
    data: {
      mimeType,
      data: base64Data,
      size: byteSize,
    },
    select: { id: true },
  });

  return `/api/media/${asset.id}`;
}
