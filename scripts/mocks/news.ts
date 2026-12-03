// Mock news items for `pnpm dev`. Live feeds are not fetched against the
// local database (see refreshNewsIfStale), so these fill the /news page.
// Links point at the real source pages with a #mock fragment.

export type MockNewsItem = {
  source: string;
  hoursAgo: number;
  title: string;
  summary?: string;
  topic?: string;
  security?: boolean;
};

export const mockNews: MockNewsItem[] = [
  {
    source: "nextjs-blog",
    hoursAgo: 5,
    title: "Next.js 16.5",
    summary:
      "Faster dev server startup, stable cache components and improved error overlays.",
  },
  {
    source: "github-advisories-npm",
    hoursAgo: 9,
    title: "Next.js middleware bypass via crafted header",
    summary: "High severity · CVE-2026-0001 · Affects next",
    topic: "Next.js",
  },
  {
    source: "nodejs-security",
    hoursAgo: 20,
    title: "Tuesday, December 1, 2026 Security Releases",
    summary:
      "Node.js 24.x and 22.x releases fix one high and two medium severity issues. Upgrade as soon as possible.",
  },
  {
    source: "react-blog",
    hoursAgo: 30,
    title: "React Compiler 1.2",
    summary:
      "Better diagnostics, support for more patterns and a smaller runtime.",
  },
  {
    source: "typescript-blog",
    hoursAgo: 52,
    title: "Announcing TypeScript 6.1",
    summary:
      "New checks for unused promises, faster project loading and editor improvements.",
  },
  {
    source: "python-insider",
    hoursAgo: 70,
    title: "Python 3.15.0 beta 1 is now available",
    summary:
      "The first beta brings the feature freeze. Library maintainers, please start testing.",
  },
  {
    source: "github-advisories-pip",
    hoursAgo: 80,
    title: "Django SQL injection in JSONField key lookups",
    summary: "High severity · CVE-2026-0002 · Affects django",
  },
  {
    source: "nodejs-blog",
    hoursAgo: 96,
    title: "Node.js 25.3.0 (Current)",
    summary:
      "Notable changes: stable permission model flags and a new test runner reporter.",
  },
  {
    source: "github-advisories-npm",
    hoursAgo: 120,
    title: "react-server-dom-webpack denial of service on malformed payloads",
    summary:
      "Medium severity · CVE-2026-0003 · Affects react-server-dom-webpack",
    topic: "React",
  },
  {
    source: "nextjs-blog",
    hoursAgo: 150,
    title: "Security update for image optimization",
    summary:
      "A patch release addresses a cache poisoning issue in the image optimizer.",
    security: true,
  },
  {
    source: "react-blog",
    hoursAgo: 200,
    title: "React Labs: what we've been working on",
    summary:
      "Updates on view transitions, activity and the next major version.",
  },
  {
    source: "typescript-blog",
    hoursAgo: 260,
    title: "TypeScript native previews",
    summary: "Try the Go-based compiler and language service today.",
  },
  {
    source: "python-insider",
    hoursAgo: 300,
    title: "Python 3.14.2 and 3.13.10 are now available",
    summary:
      "Bug fix releases with security fixes for the email and tarfile modules.",
    security: true,
  },
  {
    source: "nodejs-blog",
    hoursAgo: 340,
    title: "Node.js 24.12.0 (LTS)",
    summary:
      "Backports from Current, including the updated npm and V8 versions.",
  },
];
