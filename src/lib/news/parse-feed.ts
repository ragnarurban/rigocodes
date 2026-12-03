// Minimal RSS 2.0 / Atom and GitHub advisory parsing for the news ingester.
// Pure functions, no dependencies, covered by parse-feed.test.ts.

import type { NewsTopic } from "./sources";

export type ParsedNewsItem = {
  title: string;
  url: string;
  summary: string | null;
  publishedAt: Date;
  security: boolean;
  topic?: NewsTopic;
};

const SUMMARY_MAX = 280;
const SECURITY_PATTERN = /\b(security|vulnerabilit(y|ies)|cve-\d{4}-\d+)\b/i;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function unwrapCdata(text: string) {
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

/** Turns a feed field (maybe CDATA, maybe escaped HTML) into plain text. */
export function toPlainText(raw: string) {
  const decoded = decodeEntities(unwrapCdata(raw));
  const stripped = decoded
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeEntities(stripped).replace(/\s+/g, " ").trim();
}

export function truncate(text: string, max = SUMMARY_MAX) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function escapeTag(name: string) {
  return name.replace(":", "\\:");
}

function readTag(block: string, name: string) {
  const match = block.match(
    new RegExp(
      `<${escapeTag(name)}\\b[^>]*>([\\s\\S]*?)</${escapeTag(name)}>`,
      "i",
    ),
  );
  return match ? match[1] : null;
}

function readLink(block: string) {
  const rssLink = readTag(block, "link");
  if (rssLink?.trim()) return toPlainText(rssLink);

  // Atom: <link href="..."/>, preferring rel="alternate" (or no rel).
  const links = [...block.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
  const preferred =
    links.find(
      (attrs) => !/rel=/.test(attrs) || /rel=["']alternate/.test(attrs),
    ) ?? links[0];
  const href = preferred?.match(/href=["']([^"']+)["']/)?.[1];
  return href ? decodeEntities(href) : null;
}

function isHttpUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/** Parses RSS `<item>`s or Atom `<entry>`s. Items without a valid link or date are skipped. */
export function parseFeed(xml: string, sourceIsSecurity = false) {
  const blocks = [
    ...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi),
    ...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi),
  ].map((m) => m[1]);

  const items: ParsedNewsItem[] = [];
  for (const block of blocks) {
    const title = toPlainText(readTag(block, "title") ?? "");
    const url = readLink(block);
    const rawDate =
      readTag(block, "pubDate") ??
      readTag(block, "published") ??
      readTag(block, "updated") ??
      readTag(block, "dc:date");
    const publishedAt = rawDate ? new Date(toPlainText(rawDate)) : null;
    if (
      !title ||
      !isHttpUrl(url) ||
      !publishedAt ||
      Number.isNaN(+publishedAt)
    ) {
      continue;
    }

    const rawSummary =
      readTag(block, "description") ??
      readTag(block, "summary") ??
      readTag(block, "content");
    const summary = rawSummary ? truncate(toPlainText(rawSummary)) : "";

    items.push({
      title: truncate(title, 300),
      url,
      summary: summary || null,
      publishedAt,
      security: sourceIsSecurity || SECURITY_PATTERN.test(title),
    });
  }
  return items;
}

type GithubAdvisory = {
  html_url?: unknown;
  summary?: unknown;
  severity?: unknown;
  published_at?: unknown;
  cve_id?: unknown;
  vulnerabilities?: { package?: { name?: unknown } }[];
};

const PACKAGE_TOPICS: Record<string, NewsTopic> = {
  next: "Next.js",
  react: "React",
  "react-dom": "React",
  "react-server-dom-webpack": "React",
  typescript: "TypeScript",
};

/** Maps the GitHub global advisories API response to news items. */
export function parseGithubAdvisories(json: unknown) {
  if (!Array.isArray(json)) {
    throw new Error("Unexpected advisories response");
  }

  const items: ParsedNewsItem[] = [];
  for (const advisory of json as GithubAdvisory[]) {
    const url =
      typeof advisory.html_url === "string" ? advisory.html_url : null;
    const title = typeof advisory.summary === "string" ? advisory.summary : "";
    const publishedAt =
      typeof advisory.published_at === "string"
        ? new Date(advisory.published_at)
        : null;
    if (
      !title ||
      !isHttpUrl(url) ||
      !publishedAt ||
      Number.isNaN(+publishedAt)
    ) {
      continue;
    }

    const packages = [
      ...new Set(
        (advisory.vulnerabilities ?? [])
          .map((v) => v.package?.name)
          .filter((name): name is string => typeof name === "string"),
      ),
    ];
    const severity =
      typeof advisory.severity === "string" ? advisory.severity : null;
    const cve = typeof advisory.cve_id === "string" ? advisory.cve_id : null;
    const summary = [
      severity && `${severity[0].toUpperCase()}${severity.slice(1)} severity`,
      cve,
      packages.length > 0 && `Affects ${packages.join(", ")}`,
    ]
      .filter(Boolean)
      .join(" · ");

    items.push({
      title: truncate(title, 300),
      url,
      summary: summary || null,
      publishedAt,
      security: true,
      topic: packages
        .map((name) => PACKAGE_TOPICS[name.toLowerCase()])
        .find(Boolean),
    });
  }
  return items;
}
