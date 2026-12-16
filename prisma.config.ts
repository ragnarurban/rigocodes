import "dotenv/config";
import { defineConfig } from "prisma/config";

import {
  isLocalDb,
  LOCAL_SCHEMA_PATH,
  localDatabaseUrl,
} from "./src/lib/local-db";

// `pnpm dev` sets LOCAL_DB=1 and points Prisma at a generated SQLite copy of
// the schema. Everything else (build, migrations, tests) uses Postgres.
const local = isLocalDb();

export default defineConfig({
  schema: local ? LOCAL_SCHEMA_PATH : "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: local ? localDatabaseUrl() : process.env["DATABASE_URL"],
  },
});
