import { beforeEach, describe, expect, it, vi } from "vitest";

import { testDb } from "@/test/integration/db";

import { toggleLike, trackShare, trackView } from "./interaction";
import {
  createPost,
  deletePost,
  editPost,
  searchPosts,
  setPostPublished,
} from "./post";
import {
  countPosts,
  getAdminPosts,
  getCategoriesWithCounts,
  getPostBySlug,
  getPostForPreview,
  getPosts,
  getRelatedPosts,
} from "./post-queries";

const ADMIN = "admin@example.com";
let sessionEmail: string | null;

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("./auth", () => ({
  auth: {
    api: {
      getSession: async () =>
        sessionEmail ? { user: { email: sessionEmail } } : null,
    },
  },
}));

let categoryId: number;
let liveId: number;
let draftId: number;

beforeEach(async () => {
  vi.stubEnv("ADMIN_EMAIL", ADMIN);
  sessionEmail = ADMIN;

  // Id 1 is the hidden "uncategorized" bucket.
  await testDb.category.create({
    data: { key: "uncategorized", name: "None", translationKey: "Uncat" },
  });
  const category = await testDb.category.create({
    data: { key: "web-dev", name: "Web Dev", translationKey: "WebDev" },
  });
  categoryId = category.id;
  const series = await testDb.series.create({
    data: { slug: "series", title: "Series" },
  });
  const base = {
    description: "A sample description.",
    content: "## Hi",
    readingTime: "1 min",
    categoryId,
    seriesId: series.id,
  };
  const live = await testDb.post.create({
    data: {
      ...base,
      slug: "live",
      title: "Sample live",
      seriesOrder: 1,
      published: true,
      publishedAt: new Date("2026-01-01"),
    },
  });
  const draft = await testDb.post.create({
    data: { ...base, slug: "draft", title: "Sample draft", seriesOrder: 2 },
  });
  liveId = live.id;
  draftId = draft.id;
});

function postForm(fields: Record<string, string> = {}) {
  const form = new FormData();
  const values = {
    title: "Brand new",
    slug: "brand-new",
    category: "web-dev",
    description: "A long enough description",
    content: "Long enough content",
    createdAt: "2026-02-01",
    tags: "nextjs",
    readingTime: "1 min",
    esTitle: "Nuevo",
    esDesc: "Una descripción suficiente",
    esBody: "Contenido suficiente",
    ...fields,
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

describe("saving posts", () => {
  it("creates posts unpublished, whatever the form sends", async () => {
    const result = await createPost(null, postForm({ published: "true" }));

    expect(result.error).toBeUndefined();
    const post = await testDb.post.findFirstOrThrow({
      where: { slug: "brand-new" },
    });
    expect(post).toMatchObject({ published: false, publishedAt: null });
  });

  it("keeps the published state on edit", async () => {
    await editPost(null, postForm({ id: String(liveId) }));

    const post = await testDb.post.findUniqueOrThrow({ where: { id: liveId } });
    expect(post).toMatchObject({ title: "Brand new", published: true });
  });
});

describe("public reads", () => {
  it("only return published posts", async () => {
    expect((await getPosts()).map((p) => p.id)).toEqual([liveId]);
    expect((await getPosts({ categoryId })).map((p) => p.id)).toEqual([liveId]);
    expect(await countPosts()).toBe(1);
    expect(await countPosts(categoryId)).toBe(1);
    expect((await getCategoriesWithCounts())[0]._count.posts).toBe(1);
    expect((await searchPosts("sample", "en")).map((r) => r.title)).toEqual([
      "Sample live",
    ]);
  });

  it("hide drafts from the post page, its series and related posts", async () => {
    // Even the admin only reaches drafts through the preview.
    expect(await getPostBySlug("draft")).toBeNull();

    const live = await getPostBySlug("live");
    if (!live) throw new Error("live post not found");
    expect(live.series?.posts.map((p) => p.id)).toEqual([liveId]);
    expect(await getRelatedPosts(live)).toEqual([]);
  });

  it("ignore interactions with drafts", async () => {
    expect(await trackView(draftId)).toBeNull();
    expect(await trackShare(draftId)).toBeNull();
    expect(await toggleLike(draftId)).toBeNull();
    expect(await testDb.postLike.count()).toBe(0);
  });
});

describe("setPostPublished", () => {
  it("publishes, and keeps the first date when republishing", async () => {
    const find = () =>
      testDb.post.findUniqueOrThrow({ where: { id: draftId } });

    expect(await setPostPublished(draftId, true)).toHaveProperty("success");
    const first = await find();
    expect(first.published).toBe(true);
    expect(first.publishedAt).toBeInstanceOf(Date);

    await setPostPublished(draftId, false);
    expect(await find()).toMatchObject({
      published: false,
      publishedAt: first.publishedAt,
    });

    await setPostPublished(draftId, true);
    expect((await find()).publishedAt).toEqual(first.publishedAt);
  });

  it("reports unknown posts", async () => {
    expect(await setPostPublished(999_999, true)).toHaveProperty("error");
  });
});

describe("deletePost", () => {
  it("refuses published posts until they are unpublished", async () => {
    expect(await deletePost(liveId)).toHaveProperty("error");
    expect(await testDb.post.count({ where: { id: liveId } })).toBe(1);

    await setPostPublished(liveId, false);
    expect(await deletePost(liveId)).toHaveProperty("success");
    expect(await testDb.post.count({ where: { id: liveId } })).toBe(0);
  });
});

describe("admin access", () => {
  it("lets the admin list and preview drafts", async () => {
    expect(await getAdminPosts()).toHaveLength(2);
    const draft = await getPostForPreview(draftId);
    expect(draft?.series?.posts.map((p) => p.id)).toEqual([liveId, draftId]);
  });

  it.each([null, "someone@example.com"])("rejects %s", async (email) => {
    sessionEmail = email;

    expect(await getPostForPreview(draftId)).toBeNull();
    await expect(getAdminPosts()).rejects.toThrow("Unauthorized");
    await expect(setPostPublished(draftId, true)).rejects.toThrow(
      "Unauthorized",
    );
    await expect(deletePost(draftId)).rejects.toThrow("Unauthorized");
  });
});
