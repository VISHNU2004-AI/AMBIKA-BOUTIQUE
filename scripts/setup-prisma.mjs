import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "prisma", "schema.prisma");
const envPath = path.join(rootDir, ".env");
const syncDb = process.argv.includes("--sync-db");

// Load .env if present (without overriding existing environment variables)
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_POSTGRES_URL ||
  "";

const directDbUrl =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  dbUrl;

const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

let schema = fs.readFileSync(schemaPath, "utf8");

if (isPostgres) {
  console.log("Detected PostgreSQL DATABASE_URL. Configuring Prisma for PostgreSQL...");
  if (schema.includes('provider = "sqlite"')) {
    schema = schema.replace('provider = "sqlite"', 'provider = "postgresql"');
    fs.writeFileSync(schemaPath, schema, "utf8");
  }
} else {
  if (schema.includes('provider = "postgresql"')) {
    schema = schema.replace('provider = "postgresql"', 'provider = "sqlite"');
    fs.writeFileSync(schemaPath, schema, "utf8");
  }
}

const env = {
  ...process.env,
  ...(dbUrl ? { DATABASE_URL: dbUrl } : {}),
};

execSync("npx prisma generate", { stdio: "inherit", env });

if (isPostgres && syncDb) {
  console.log("Pushing Prisma schema to PostgreSQL database...");
  execSync("npx prisma db push --accept-data-loss --skip-generate", {
    stdio: "inherit",
    env: {
      ...env,
      DATABASE_URL: directDbUrl,
    },
  });

  // Auto-seed only if the database has no categories yet
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrl } },
  });

  try {
    const categoryCount = await prisma.category.count();
    if (categoryCount === 0) {
      console.log("Empty PostgreSQL database detected. Running initial seed...");
      execSync("npx tsx prisma/seed.ts", { stdio: "inherit", env });
    } else {
      console.log(
        `PostgreSQL already contains ${categoryCount} categories. Skipping seed.`
      );
    }

    // Ensure core additional categories exist (idempotent; won't overwrite custom edits)
    const requiredCategories = [
      {
        name: "Short Dress",
        slug: "short-dress",
        description:
          "Tailored mini silhouettes, airy cocktail dresses, and contemporary day-to-evening short dresses.",
        displayOrder: 5,
      },
      {
        name: "Anarkali",
        slug: "anarkali",
        description:
          "Floor-grazing kalidar anarkalis, hand-embroidered festive flares, and timeless flowing silhouettes.",
        displayOrder: 6,
      },
      {
        name: "Body Cone",
        slug: "body-cone",
        description:
          "Sculpted figure-hugging silhouettes, evening statement cuts, and modern minimalist body cone dresses.",
        displayOrder: 7,
      },
    ];
    for (const cat of requiredCategories) {
      await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
    }

    // Migrate any oversized inline data:image/... strings into MediaAsset for CDN caching
    const DATA_URI_REGEX = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/;
    const inlineImages = await prisma.productImage.findMany({
      where: { url: { startsWith: "data:image/" } },
      select: { id: true, url: true },
    });
    if (inlineImages.length > 0) {
      console.log(
        `Migrating ${inlineImages.length} inline ProductImage assets to MediaAsset...`
      );
      for (const img of inlineImages) {
        const match = DATA_URI_REGEX.exec(img.url);
        if (!match) continue;
        const asset = await prisma.mediaAsset.create({
          data: {
            mimeType: match[1],
            data: match[2],
            size: Math.floor((match[2].length * 3) / 4),
          },
          select: { id: true },
        });
        await prisma.productImage.update({
          where: { id: img.id },
          data: { url: `/api/media/${asset.id}` },
        });
      }
      console.log("Inline media migration complete.");
    }

    // Ensure StoreSetting branding reflects ENDI CLOTHING
    const brandSettingUpdates = [
      {
        key: "neonTickerText",
        oldFragment: "AMBICA",
        newValue:
          "ENDI CLOTHING — MADE TO BE WORN • DISCOVER THE COLLECTION • NEW SEASON / NEW STORIES • TIMELESS CRAFT & MODERN SILHOUETTES • COMPLIMENTARY EXPRESS SHIPPING ACROSS INDIA",
      },
      {
        key: "contactEmail",
        oldFragment: "ambica.fashion",
        newValue: "concierge@endi.fashion",
      },
      {
        key: "boutiqueAddress",
        oldFragment: "AMBICA",
        newValue: "ENDI CLOTHING Atelier & Showroom, 14 Kala Ghoda, Fort, Mumbai 400001",
      },
    ];
    for (const item of brandSettingUpdates) {
      const existingSetting = await prisma.storeSetting.findUnique({
        where: { key: item.key },
      });
      if (existingSetting && existingSetting.value.includes(item.oldFragment)) {
        await prisma.storeSetting.update({
          where: { key: item.key },
          data: { value: item.newValue },
        });
      }
    }

    // Backfill unique Product.productCode for any legacy products missing one
    const PREFIX_MAP = {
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
    const allProducts = await prisma.product.findMany({
      orderBy: { createdAt: "asc" },
      include: { category: { select: { slug: true, name: true } } },
    });
    const usedCodes = new Set();
    let maxSeq = 0;
    for (const p of allProducts) {
      if (p.productCode) {
        usedCodes.add(p.productCode);
        const m = /-(\d+)$/.exec(p.productCode);
        if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
      }
    }
    let backfilledCount = 0;
    for (const p of allProducts) {
      if (p.productCode) continue;
      const slug = p.category?.slug || "";
      const prefix =
        PREFIX_MAP[slug] ||
        (slug || p.category?.name || "GN")
          .replace(/[^a-zA-Z0-9]+/g, "")
          .slice(0, 2)
          .toUpperCase()
          .padEnd(2, "X");
      maxSeq += 1;
      let code = `ENDI-${prefix}-${String(maxSeq).padStart(4, "0")}`;
      while (usedCodes.has(code)) {
        maxSeq += 1;
        code = `ENDI-${prefix}-${String(maxSeq).padStart(4, "0")}`;
      }
      usedCodes.add(code);
      await prisma.product.update({
        where: { id: p.id },
        data: { productCode: code },
      });
      backfilledCount += 1;
    }
    if (backfilledCount > 0) {
      console.log(`Backfilled productCode for ${backfilledCount} products.`);
    }

    // Backfill OrderItem.productCode snapshot where linked product has a code
    const itemsMissingCode = await prisma.orderItem.findMany({
      where: { productCode: null, productId: { not: null } },
      include: { product: { select: { productCode: true } } },
    });
    for (const oi of itemsMissingCode) {
      if (oi.product?.productCode) {
        await prisma.orderItem.update({
          where: { id: oi.id },
          data: { productCode: oi.product.productCode },
        });
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}
