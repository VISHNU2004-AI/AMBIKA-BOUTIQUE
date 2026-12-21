import type { Prisma } from "@prisma/client";

type DbClient = Pick<
  Prisma.TransactionClient,
  "product" | "order"
>;

const CATEGORY_PREFIX_MAP: Record<string, string> = {
  blouse: "BL",
  "suit-kurti-sets": "SK",
  "lehenga-couture": "LC",
  "indo-western-gowns": "IW",
  "ethnic-couture": "EC",
  "contemporary-coords": "CC",
  "short-dress": "SD",
  anarkali: "AN",
  "body-cone": "BC",
};

export function getCategoryCodePrefix(
  categorySlug?: string | null,
  categoryName?: string | null
): string {
  if (categorySlug && CATEGORY_PREFIX_MAP[categorySlug]) {
    return CATEGORY_PREFIX_MAP[categorySlug];
  }
  const source = (categorySlug || categoryName || "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim();
  if (!source) return "GN";

  const words = source.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase().padEnd(2, "X");
}

/**
 * Auto-generates a unique, human-readable product code like `ENDI-BL-0001`.
 */
export async function generateProductCode(
  db: DbClient,
  categorySlug?: string | null,
  categoryName?: string | null
): Promise<string> {
  const prefix = getCategoryCodePrefix(categorySlug, categoryName);
  const existing = await db.product.findMany({
    where: { productCode: { not: null } },
    select: { productCode: true },
  });

  let maxSeq = 0;
  const used = new Set<string>();
  for (const row of existing) {
    if (!row.productCode) continue;
    used.add(row.productCode);
    const match = /-(\d+)$/.exec(row.productCode);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxSeq) maxSeq = n;
    }
  }

  let seq = maxSeq + 1;
  let candidate = `ENDI-${prefix}-${String(seq).padStart(4, "0")}`;
  while (used.has(candidate)) {
    seq += 1;
    candidate = `ENDI-${prefix}-${String(seq).padStart(4, "0")}`;
  }
  return candidate;
}

/**
 * Returns today's date stamp in IST as YYYYMMDD (e.g. "20261219").
 */
export function getIstDateStamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return `${year}${month}${day}`;
}

/**
 * Auto-generates a clean, date-stamped unique order number like `ENDI-20261219-0001`.
 */
export async function generateOrderNumber(
  db: DbClient,
  attemptOffset = 0
): Promise<string> {
  const stamp = getIstDateStamp();
  const basePrefix = `ENDI-${stamp}-`;

  const existingToday = await db.order.findMany({
    where: { orderNumber: { startsWith: basePrefix } },
    select: { orderNumber: true },
  });

  let maxSeq = 0;
  for (const row of existingToday) {
    const tail = row.orderNumber.slice(basePrefix.length);
    const n = parseInt(tail, 10);
    if (!Number.isNaN(n) && n > maxSeq) {
      maxSeq = n;
    }
  }

  const nextSeq = maxSeq + 1 + attemptOffset;
  return `${basePrefix}${String(nextSeq).padStart(4, "0")}`;
}

export function generateTrackingNumber(orderNumber: string): string {
  const suffix = orderNumber.replace(/^ENDI-/, "").replace(/[^A-Z0-9-]/gi, "");
  return `BD-${suffix}`;
}
