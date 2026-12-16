import "server-only";

import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";

// Anonymous visitor id used to make likes one-per-visitor without accounts.
// Reading works anywhere; creating the cookie only works in server actions
// and route handlers (Next.js forbids setting cookies while rendering).

const COOKIE = "visitor_id";
const ONE_YEAR = 60 * 60 * 24 * 365;
const VALID_ID = /^[0-9a-f-]{36}$/;

export async function getVisitorId(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && VALID_ID.test(value) ? value : null;
}

export async function getOrCreateVisitorId(): Promise<string> {
  const existing = await getVisitorId();
  if (existing) return existing;

  const id = randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return id;
}
