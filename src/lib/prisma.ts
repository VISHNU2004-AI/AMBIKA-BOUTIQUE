import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const resolvedDbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_POSTGRES_URL ||
  "";

if (resolvedDbUrl) {
  process.env.DATABASE_URL = resolvedDbUrl;
} else {
  const bundledDb = path.join(process.cwd(), "prisma", "dev.db");
  const isVercelRuntime =
    process.env.VERCEL === "1" &&
    process.env.NEXT_PHASE !== "phase-production-build";

  if (isVercelRuntime && fs.existsSync(bundledDb)) {
    const tmpDb = "/tmp/dev.db";
    if (!fs.existsSync(tmpDb)) {
      fs.copyFileSync(bundledDb, tmpDb);
    }
    process.env.DATABASE_URL = `file:${tmpDb}`;
  } else {
    process.env.DATABASE_URL = `file:${bundledDb}`;
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
