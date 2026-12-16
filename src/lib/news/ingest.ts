import "server-only";

import { isLocalDb } from "../local-db";
import prisma from "../prisma";
import { parseFeed, parseGithubAdvisories } from "./parse-feed";
import {
  NEWS_TTL_MINUTES,
  type NewsSourceConfig,
  newsSources,
} from "./sources";

// Fetches the official feeds and upserts them into NewsItem. The /news page
// calls refreshNewsIfStale() through `after()`, so readers never wait on it.

const FETCH_TIMEOUT_MS = 10_000;
const MAX_ITEMS_PER_SOURCE = 30;
const KEEP_DAYS = 365;

async function fetchSource(source: NewsSourceConfig) {
  const response = await fetch(source.feedUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; news-reader/1.0)",
      Accept:
        source.format === "github-advisories"
          ? "application/vnd.github+json"
          : "application/rss+xml, application/atom+xml, application/xml;q=0.9",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const items =
    source.format === "github-advisories"
      ? parseGithubAdvisories(await response.json())
      : parseFeed(await response.text(), source.security);

  return items
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, MAX_ITEMS_PER_SOURCE);
}

async function ingestSource(source: NewsSourceConfig) {
  const { format: _format, security: _security, ...row } = source;
  const { id: sourceId } = await prisma.newsSource.upsert({
    where: { key: source.key },
    update: row,
    create: row,
  });

  try {
    const items = await fetchSource(source);
    for (const item of items) {
      const data = {
        title: item.title,
        summary: item.summary,
        publishedAt: item.publishedAt,
        security: item.security,
        topic: item.topic ?? source.topic,
      };
      await prisma.newsItem.upsert({
        where: { url: item.url },
        update: data,
        create: { ...data, url: item.url, sourceId },
      });
    }
    await prisma.newsSource.update({
      where: { id: sourceId },
      data: { lastFetchedAt: new Date(), lastError: null },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Recording the attempt keeps a broken feed from being retried on every request.
    await prisma.newsSource.update({
      where: { id: sourceId },
      data: { lastFetchedAt: new Date(), lastError: message.slice(0, 200) },
    });
  }
}

export async function refreshNews() {
  await Promise.allSettled(newsSources.map(ingestSource));
  await prisma.newsItem.deleteMany({
    where: {
      publishedAt: { lt: new Date(Date.now() - KEEP_DAYS * 86_400_000) },
    },
  });
}

async function isStale() {
  const threshold = new Date(Date.now() - NEWS_TTL_MINUTES * 60_000);
  const fresh = await prisma.newsSource.count({
    where: {
      key: { in: newsSources.map((s) => s.key) },
      lastFetchedAt: { gte: threshold },
    },
  });
  return fresh < newsSources.length;
}

let inflight: Promise<void> | null = null;

/**
 * Refreshes when any source is older than NEWS_TTL_MINUTES. Skipped for the
 * local SQLite database (`pnpm dev` shows seeded mocks) unless NEWS_LIVE=1.
 */
export async function refreshNewsIfStale() {
  if (isLocalDb() && process.env.NEWS_LIVE !== "1") return;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      if (await isStale()) await refreshNews();
    } catch (error) {
      console.error("News refresh failed", error);
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
