// Fixed environment for local development (`pnpm dev`). These values are
// deliberately not secret: they only ever unlock the throwaway SQLite
// database in `.dev/`, never a hosted one.
export const LOCAL_ENV = {
  LOCAL_DB: "1",
  ADMIN_EMAIL: "admin@localhost.dev",
  ADMIN_PASSWORD: "admin1234",
  BETTER_AUTH_SECRET: "local-dev-secret-not-for-production-0123456789",
  BETTER_AUTH_URL: "http://localhost:3000",
} as const;
