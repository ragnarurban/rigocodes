import { notFound } from "next/navigation";

// Any path under a locale that no other route matches renders the localized
// [locale]/not-found.tsx (inside the site layout) with a 404 status.
export default function CatchAll() {
  notFound();
}
