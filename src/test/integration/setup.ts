import { afterAll, beforeEach, vi } from "vitest";

import { getTestDatabaseUrl, resetDatabase, testDb } from "./db";

// Fail before any test file (and the app's Prisma client) is imported.
getTestDatabaseUrl();

// Server actions call revalidatePath, which only works inside a Next.js request.
// `server-only` throws outside a React Server environment; tests are server code.
vi.mock("server-only", () => ({}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await testDb.$disconnect();
});
