import { describe, expect, it } from "vitest";

import {
  decodeEntities,
  parseFeed,
  parseGithubAdvisories,
  toPlainText,
  truncate,
} from "./parse-feed";

const rss = `<?xml version="1.0"?>
<rss version="2.0"><channel>
  <title>Blog</title>
  <link>https://example.com</link>
  <item>
    <title><![CDATA[React 20 &amp; friends]]></title>
    <link>https://example.com/react-20</link>
    <pubDate>Mon, 30 Nov 2026 15:11:18 GMT</pubDate>
    <description>&lt;p&gt;Hello &lt;b&gt;world&lt;/b&gt;&lt;/p&gt;</description>
  </item>
  <item>
    <title>Security release for CVE-2026-1234</title>
    <link>https://example.com/security</link>
    <pubDate>Sun, 29 Nov 2026 10:00:00 GMT</pubDate>
  </item>
  <item>
    <title>No date</title>
    <link>https://example.com/no-date</link>
  </item>
  <item>
    <title>Bad link</title>
    <link>javascript:alert(1)</link>
    <pubDate>Sun, 29 Nov 2026 10:00:00 GMT</pubDate>
  </item>
</channel></rss>`;

const atom = `<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <title type="html">Atom &lt;em&gt;post&lt;/em&gt;</title>
    <link rel="self" href="https://example.com/self"/>
    <link rel="alternate" href="https://example.com/atom-post"/>
    <published>2026-11-20T08:00:00Z</published>
    <summary>Short summary</summary>
  </entry>
</feed>`;

describe("parseFeed", () => {
  it("parses RSS items and skips invalid ones", () => {
    const items = parseFeed(rss);

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      title: "React 20 & friends",
      url: "https://example.com/react-20",
      summary: "Hello world",
      publishedAt: new Date("2026-11-30T15:11:18Z"),
      security: false,
    });
    expect(items[1]).toMatchObject({ security: true, summary: null });
  });

  it("parses Atom entries using the alternate link", () => {
    expect(parseFeed(atom)).toEqual([
      {
        title: "Atom post",
        url: "https://example.com/atom-post",
        summary: "Short summary",
        publishedAt: new Date("2026-11-20T08:00:00Z"),
        security: false,
      },
    ]);
  });

  it("marks everything as security for security sources", () => {
    expect(parseFeed(rss, true).every((item) => item.security)).toBe(true);
  });
});

describe("parseGithubAdvisories", () => {
  it("maps advisories and picks a topic from the affected package", () => {
    const [item] = parseGithubAdvisories([
      {
        html_url: "https://github.com/advisories/GHSA-1",
        summary: "Next.js cache poisoning",
        severity: "high",
        cve_id: "CVE-2026-1",
        published_at: "2026-11-19T22:23:21Z",
        vulnerabilities: [
          { package: { name: "next" } },
          { package: { name: "next" } },
        ],
      },
    ]);

    expect(item).toEqual({
      title: "Next.js cache poisoning",
      url: "https://github.com/advisories/GHSA-1",
      summary: "High severity · CVE-2026-1 · Affects next",
      publishedAt: new Date("2026-11-19T22:23:21Z"),
      security: true,
      topic: "Next.js",
    });
  });

  it("rejects a non-array response", () => {
    expect(() => parseGithubAdvisories({ message: "rate limited" })).toThrow();
  });
});

describe("text helpers", () => {
  it("decodes numeric and named entities", () => {
    expect(decodeEntities("&#39;a&#x27; &lt;b&gt; &unknown;")).toBe(
      "'a' <b> &unknown;",
    );
  });

  it("strips scripts and tags", () => {
    expect(toPlainText("<p>Hi<script>x()</script> there</p>")).toBe("Hi there");
  });

  it("truncates on a word boundary", () => {
    expect(truncate("one two three four", 16)).toBe("one two three…");
    expect(truncate("short", 16)).toBe("short");
  });
});
