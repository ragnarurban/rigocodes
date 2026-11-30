import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

import { isLocalDb, localDatabaseUrl } from "./local-db";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

// The generated client must match the adapter's provider: `pnpm dev`
// generates a SQLite client, `pnpm build` / postinstall a Postgres one.
const adapter = isLocalDb()
  ? new PrismaBetterSqlite3({ url: localDatabaseUrl() })
  : new PrismaPg({ connectionString: process.env.DATABASE_URL });

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
export default prisma;
