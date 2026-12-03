import "server-only";

import prisma from "../prisma";
import { newsSources } from "./sources";

const MAX_ITEMS = 200;

export async function getNews() {
  const [items, sources] = await Promise.all([
    prisma.newsItem.findMany({
      orderBy: { publishedAt: "desc" },
      take: MAX_ITEMS,
      include: { source: { select: { name: true } } },
    }),
    prisma.newsSource.findMany({
      select: { key: true, name: true, lastFetchedAt: true, lastError: true },
    }),
  ]);

  const configured = new Set(newsSources.map((s) => s.key));
  const fetchedAt = sources.reduce<Date | null>(
    (latest, s) =>
      s.lastFetchedAt && (!latest || s.lastFetchedAt > latest)
        ? s.lastFetchedAt
        : latest,
    null,
  );

  return {
    items: items.map((item) => ({
      id: item.id,
      url: item.url,
      title: item.title,
      summary: item.summary,
      topic: item.topic,
      security: item.security,
      source: item.source.name,
      publishedAt: item.publishedAt.toISOString(),
    })),
    unavailable: sources
      .filter((s) => s.lastError && configured.has(s.key))
      .map((s) => s.name),
    fetchedAt: fetchedAt?.toISOString() ?? null,
  };
}

export type NewsData = Awaited<ReturnType<typeof getNews>>;
export type NewsEntry = NewsData["items"][number];

/** Latest few items for the home page teaser. */
export async function getLatestNews(take = 3) {
  return prisma.newsItem.findMany({
    orderBy: { publishedAt: "desc" },
    take,
    include: { source: { select: { name: true } } },
  });
}
