import path from "node:path";

// Local development mode (`pnpm dev`): the app runs against a SQLite file
// instead of the Postgres database in DATABASE_URL. `scripts/dev.ts` sets
// LOCAL_DB=1 for every process it starts.

/** Directory holding the generated SQLite schema and database file. */
export const LOCAL_DIR = ".dev";
export const LOCAL_SCHEMA_PATH = `${LOCAL_DIR}/schema.prisma`;

export function isLocalDb(): boolean {
  return process.env.LOCAL_DB === "1";
}

/** `file:` URL of the local SQLite database, absolute so it never depends on cwd quirks. */
export function localDatabaseUrl(): string {
  const file = path.resolve(process.cwd(), LOCAL_DIR, "dev.db");
  return `file:${file.replaceAll("\\", "/")}`;
}
