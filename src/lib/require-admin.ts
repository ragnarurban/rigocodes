import "server-only";

import { headers } from "next/headers";

import { auth } from "./auth";

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

/**
 * The admin's session, or null for everyone else.
 *
 * Sign-up is enabled in better-auth, so a session alone is not enough: the
 * session user must also be ADMIN_EMAIL.
 */
export async function getAdminSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!session || !adminEmail || session.user.email !== adminEmail) {
    return null;
  }

  return session;
}

/**
 * Ensures the current request belongs to the admin. Call it at the top of
 * every mutating or private server action and admin-only read.
 */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new UnauthorizedError();
  return session;
}
