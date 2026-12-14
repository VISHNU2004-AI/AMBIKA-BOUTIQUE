import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "prisma", "schema.prisma");
const syncDb = process.argv.includes("--sync-db");

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_POSTGRES_URL ||
  "";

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
    env,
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
  } finally {
    await prisma.$disconnect();
  }
}
