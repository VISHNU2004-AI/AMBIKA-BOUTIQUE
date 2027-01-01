import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { escapeCsvCell } from "@/lib/format";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveAbsoluteUrl(url: string, baseUrl: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${baseUrl}${trimmed}`;
  }
  return `${baseUrl}/${trimmed}`;
}

function resolveBaseUrl(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl && !envUrl.includes("localhost")) {
    return envUrl.replace(/\/+$/, "");
  }
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "https";
  if (host && !host.includes("localhost")) {
    return `${proto}://${host}`.replace(/\/+$/, "");
  }
  return "https://www.endiclothing.store";
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const format = (searchParams.get("format") || "xml").toLowerCase();
    const baseUrl = resolveBaseUrl(req);

    const products = await prisma.product.findMany({
      where: { isPublished: true },
      orderBy: [{ createdAt: "desc" }],
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { select: { stock: true } },
        category: { select: { name: true, slug: true } },
      },
    });

    const rows = products
      .filter((p) => {
        const imgUrl = p.images[0]?.url?.trim() || "";
        return imgUrl.length > 0 && !imgUrl.startsWith("data:image/");
      })
      .map((p) => {
        const catalogId = p.productCode || p.id;
        const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
        const availability = totalStock > 0 ? "in stock" : "out of stock";
        const imageLink = resolveAbsoluteUrl(p.images[0].url, baseUrl);
        const additionalImages = p.images
          .slice(1, 5)
          .map((img) => img.url?.trim())
          .filter((u): u is string => Boolean(u && !u.startsWith("data:image/")))
          .map((u) => resolveAbsoluteUrl(u, baseUrl));
        const description = (p.description || p.headline || p.name)
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 4900);
        const hasSale =
          typeof p.salePrice === "number" &&
          p.salePrice > 0 &&
          p.salePrice < p.basePrice;

        return {
          id: catalogId,
          title: p.name.trim().slice(0, 150),
          description,
          availability,
          condition: "new",
          price: `${p.basePrice.toFixed(2)} INR`,
          salePrice: hasSale ? `${p.salePrice!.toFixed(2)} INR` : "",
          link: `${baseUrl}/products/${p.slug}`,
          imageLink,
          additionalImages,
          brand: "ENDI CLOTHING",
          productType: p.category?.name || "Women's Apparel",
          googleCategory: "Apparel & Accessories > Clothing",
        };
      });

    if (format === "csv") {
      const headers = [
        "id",
        "title",
        "description",
        "availability",
        "condition",
        "price",
        "sale_price",
        "link",
        "image_link",
        "additional_image_link",
        "brand",
        "product_type",
        "google_product_category",
      ];
      const csv = [
        headers.join(","),
        ...rows.map((r) =>
          [
            r.id,
            r.title,
            r.description,
            r.availability,
            r.condition,
            r.price,
            r.salePrice,
            r.link,
            r.imageLink,
            r.additionalImages.join(","),
            r.brand,
            r.productType,
            r.googleCategory,
          ]
            .map(escapeCsvCell)
            .join(",")
        ),
      ].join("\n");

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      });
    }

    const itemsXml = rows
      .map(
        (r) => `    <item>
      <g:id>${escapeXml(r.id)}</g:id>
      <g:title>${escapeXml(r.title)}</g:title>
      <g:description>${escapeXml(r.description)}</g:description>
      <g:link>${escapeXml(r.link)}</g:link>
      <g:image_link>${escapeXml(r.imageLink)}</g:image_link>
${r.additionalImages
  .map((url) => `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`)
  .join("\n")}
      <g:availability>${r.availability}</g:availability>
      <g:condition>${r.condition}</g:condition>
      <g:price>${r.price}</g:price>
${r.salePrice ? `      <g:sale_price>${r.salePrice}</g:sale_price>\n` : ""}      <g:brand>${escapeXml(r.brand)}</g:brand>
      <g:product_type>${escapeXml(r.productType)}</g:product_type>
      <g:google_product_category>${escapeXml(r.googleCategory)}</g:google_product_category>
    </item>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>ENDI CLOTHING — Meta Ads Product Catalog</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Live product catalog feed for ENDI CLOTHING synced automatically with Meta Commerce Manager.</description>
${itemsXml}
  </channel>
</rss>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("Meta catalog feed failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate product catalog feed" },
      { status: 500 }
    );
  }
}
