// Official sources for the /news page. Add a source here and the next
// ingest creates its NewsSource row. Topics drive the page's filter chips.

export type NewsFormat = "rss" | "github-advisories";

export type NewsSourceConfig = {
  key: string;
  name: string;
  website: string;
  feedUrl: string;
  topic: NewsTopic;
  format: NewsFormat;
  /** Every item from this source is a security advisory. */
  security?: boolean;
};

export const NEWS_TOPICS = [
  "Node.js",
  "React",
  "Next.js",
  "TypeScript",
  "Python",
] as const;

export type NewsTopic = (typeof NEWS_TOPICS)[number];

const advisories = (ecosystem: string, packages: string[]) =>
  `https://api.github.com/advisories?type=reviewed&ecosystem=${ecosystem}&affects=${packages.join(",")}&per_page=20`;

export const newsSources: NewsSourceConfig[] = [
  {
    key: "nodejs-blog",
    name: "Node.js",
    website: "https://nodejs.org/en/blog",
    feedUrl: "https://nodejs.org/en/feed/blog.xml",
    topic: "Node.js",
    format: "rss",
  },
  {
    key: "nodejs-security",
    name: "Node.js Security",
    website: "https://nodejs.org/en/blog/vulnerability",
    feedUrl: "https://nodejs.org/en/feed/vulnerability.xml",
    topic: "Node.js",
    format: "rss",
    security: true,
  },
  {
    key: "react-blog",
    name: "React",
    website: "https://react.dev/blog",
    feedUrl: "https://react.dev/rss.xml",
    topic: "React",
    format: "rss",
  },
  {
    key: "nextjs-blog",
    name: "Next.js",
    website: "https://nextjs.org/blog",
    feedUrl: "https://nextjs.org/feed.xml",
    topic: "Next.js",
    format: "rss",
  },
  {
    key: "typescript-blog",
    name: "TypeScript",
    website: "https://devblogs.microsoft.com/typescript/",
    feedUrl: "https://devblogs.microsoft.com/typescript/feed/",
    topic: "TypeScript",
    format: "rss",
  },
  {
    key: "python-insider",
    name: "Python Insider",
    website: "https://blog.python.org/",
    feedUrl: "https://blog.python.org/feeds/posts/default",
    topic: "Python",
    format: "rss",
  },
  {
    key: "github-advisories-npm",
    name: "GitHub Advisories (npm)",
    website: "https://github.com/advisories?query=ecosystem%3Anpm",
    feedUrl: advisories("npm", [
      "next",
      "react",
      "react-dom",
      "react-server-dom-webpack",
      "typescript",
    ]),
    topic: "Next.js",
    format: "github-advisories",
    security: true,
  },
  {
    key: "github-advisories-pip",
    name: "GitHub Advisories (pip)",
    website: "https://github.com/advisories?query=ecosystem%3Apip",
    feedUrl: advisories("pip", ["django", "flask", "fastapi", "requests"]),
    topic: "Python",
    format: "github-advisories",
    security: true,
  },
];

/** Minutes a successful fetch is considered fresh. */
export const NEWS_TTL_MINUTES = 15;
