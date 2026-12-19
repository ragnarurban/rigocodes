import { beforeEach, describe, expect, it, vi } from "vitest";

import { testDb } from "@/test/integration/db";

import { toggleLike, trackShare, trackView } from "./interaction";
import { searchPosts } from "./post";

// Server actions read the visitor cookie through next/headers.
const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined,
    set: (name: string, value: string) => cookieJar.set(name, value),
  }),
}));

let postId: number;

beforeEach(async () => {
  cookieJar.clear();
  const category = await testDb.category.create({
    data: { key: "web-dev", name: "Web Dev", translationKey: "WebDev" },
  });
  const post = await testDb.post.create({
    data: {
      slug: "server-components",
      title: "The Quiet Power of Server Components",
      description: "Rendering moves back to the server.",
      esTitle: "El poder de los Server Components",
      content: "## Hi",
      readingTime: "5 min",
      published: true,
      categoryId: category.id,
    },
  });
  await testDb.post.create({
    data: {
      slug: "percent",
      title: "100% CSS",
      description: "Only styles.",
      content: "## Hi",
      readingTime: "2 min",
      published: true,
      categoryId: category.id,
    },
  });
  postId = post.id;
});

describe("searchPosts", () => {
  it("matches titles case-insensitively and returns the post link", async () => {
    const results = await searchPosts("QUIET power", "en");

    expect(results).toEqual([
      {
        href: "/blog/web-dev/server-components",
        title: "The Quiet Power of Server Components",
        category: "Web Dev",
      },
    ]);
  });

  it("matches Spanish fields and localizes the title", async () => {
    const [result] = await searchPosts("el poder", "es");

    expect(result.title).toBe("El poder de los Server Components");
  });

  it("treats LIKE wildcards literally", async () => {
    expect(await searchPosts("0%", "en")).toHaveLength(1);
    expect(await searchPosts("%%", "en")).toEqual([]);
  });

  it("ignores queries that are too short", async () => {
    expect(await searchPosts("a", "en")).toEqual([]);
  });
});

describe("interactions", () => {
  it("toggles a like once per visitor", async () => {
    expect(await toggleLike(postId)).toEqual({ likes: 1, liked: true });
    expect(await toggleLike(postId)).toEqual({ likes: 0, liked: false });
    expect(cookieJar.get("visitor_id")).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("counts views and shares", async () => {
    expect(await trackView(postId)).toBe(1);
    expect(await trackShare(postId)).toBe(1);
  });

  it("returns null for unknown or invalid posts", async () => {
    expect(await trackView(999_999)).toBeNull();
    expect(await toggleLike(-1)).toBeNull();
  });
});
