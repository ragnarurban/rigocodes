// Pure helpers for posts. No database or Next.js imports, so they can be used
// from server components, client components and unit tests alike.

export const BLOG_PAGE_SIZE = 5;

type LocalizableFields = {
  title: string;
  description: string;
  content?: string;
  esTitle?: string | null;
  esDesc?: string | null;
  esBody?: string | null;
};

/** Picks the Spanish fields for `es` and falls back to English when empty. */
export function localizePost(post: LocalizableFields, locale: string) {
  const es = locale === "es";
  return {
    title: (es && post.esTitle) || post.title,
    description: (es && post.esDesc) || post.description,
    content: (es && post.esBody) || post.content || "",
  };
}

/** Same fallback rule for any bilingual pair, e.g. series titles. */
export function localized(
  en: string,
  es: string | null | undefined,
  locale: string,
) {
  return (locale === "es" && es) || en;
}

export function postHref(post: { slug: string; category: { key: string } }) {
  return `/blog/${post.category.key}/${post.slug}`;
}

/** Parses a `?page=` value. Anything that isn't a positive integer is page 1. */
export function parsePage(value: unknown): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/** Clamps `page` into range and returns the offset for that page. */
export function paginate(total: number, page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return { page: current, totalPages, skip: (current - 1) * pageSize };
}

/** Splits a comma (or newline) separated field into trimmed, non-empty items. */
export function splitList(value: string | null | undefined, separator = ",") {
  if (!value) return [];
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

type RelatedCandidate = {
  id: number;
  categoryId: number;
  createdAt: Date;
  tags: { id: number }[];
};

/**
 * Orders candidates by relevance to `current`: two points per shared tag,
 * one for the same category, newest first on ties. Unrelated posts and the
 * current post itself are dropped.
 */
export function rankRelated<T extends RelatedCandidate>(
  current: RelatedCandidate,
  candidates: T[],
  limit: number,
): T[] {
  const tagIds = new Set(current.tags.map((tag) => tag.id));
  return candidates
    .filter((post) => post.id !== current.id)
    .map((post) => ({
      post,
      score:
        post.tags.filter((tag) => tagIds.has(tag.id)).length * 2 +
        (post.categoryId === current.categoryId ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.createdAt.getTime() - a.post.createdAt.getTime(),
    )
    .slice(0, limit)
    .map(({ post }) => post);
}

/** Position of the current post in its (already ordered) series. */
export function seriesNav<T extends { id: number }>(
  parts: T[],
  currentId: number,
) {
  const index = parts.findIndex((part) => part.id === currentId);
  if (index === -1) return null;
  return {
    index,
    prev: index > 0 ? parts[index - 1] : null,
    next: index < parts.length - 1 ? parts[index + 1] : null,
  };
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
