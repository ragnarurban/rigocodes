import { site } from "@/config/site";
import { getPosts } from "@/lib/post-queries";
import { postHref } from "@/lib/post-utils";

// RSS 2.0 feed of the latest posts (English). Lives outside [locale]; the
// proxy matcher skips paths with a file extension, so no locale redirect.

const escapeXml = (value: string) =>
  value.replace(
    /[<>&'"]/g,
    (char) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      })[char] as string,
  );

// Render per request (cached by the CDN via Cache-Control) instead of
// querying the database at build time.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const posts = await getPosts({ take: 20 });
    const items = posts
      .map((post) => {
        const url = `${site.url}/en${postHref(post)}`;
        return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category.name)}</category>
      <pubDate>${post.createdAt.toUTCString()}</pubDate>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${site.url}/en</link>
    <description>Web development, game development and personal projects.</description>
    <language>en</language>
    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=3600",
      },
    });
  } catch (error) {
    console.error("RSS feed failed", error);
    return new Response("Feed temporarily unavailable", { status: 503 });
  }
}
