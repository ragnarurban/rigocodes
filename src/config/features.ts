// Feature flags. A feature is on only when its variable is exactly "true" in
// .env; "false", empty or missing means off. Flags are read at build time, so
// changing one needs a rebuild (or a dev server restart).
//
// next.config.ts uses this registry to leave disabled features out of the
// build:
// - Route files named `<file>.<feature>.tsx` (page.news.tsx) are only routes
//   while the feature is on.
// - `process.env.FEATURE_*` is replaced with a literal. In shared code, compare
//   it in place (`process.env.FEATURE_NEWS === "true"`) instead of importing a
//   constant: the bundler only drops a branch, and the `import()`s inside it,
//   when the condition is in the same file.

export const FEATURES = {
  news: "FEATURE_NEWS",
  suggest: "FEATURE_SUGGEST",
  contact: "FEATURE_CONTACT",
} as const;

type Env = Record<string, string | undefined>;

/** Every flag as "true" or "false", so missing ones are inlined too. */
export function featureEnv(env: Env): Record<string, string> {
  return Object.fromEntries(
    Object.values(FEATURES).map((key) => [key, String(env[key] === "true")]),
  );
}

/** Extra `pageExtensions` that turn on the routes of enabled features. */
export function featurePageExtensions(env: Env): string[] {
  return Object.entries(FEATURES)
    .filter(([, key]) => env[key] === "true")
    .flatMap(([name]) => [`${name}.ts`, `${name}.tsx`]);
}
