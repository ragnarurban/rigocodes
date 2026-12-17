import "server-only";

import { cache } from "react";

import { rankRelated } from "./post-utils";
import prisma from "./prisma";
import { getAdminSession, requireAdmin } from "./require-admin";
import { getVisitorId } from "./visitor";

import type { Prisma } from "@/generated/prisma/client";

// Read queries for posts. They live outside the "use server" files so they
// are not exposed as server actions. Errors are not swallowed: a failing
// query reaches the nearest error.tsx instead of looking like an empty list.
//
// Public reads must filter on `published: true`. Unpublished posts are only
// returned by the admin-only reads at the end of this file.

const cardInclude = { category: true, tags: true } as const;

export type PostCardData = Awaited<ReturnType<typeof getPosts>>[number];

type PostListFilter = {
  categoryId?: number;
  take?: number;
  skip?: number;
};

/** Published posts, newest first. */
export async function getPosts({
  categoryId,
  take,
  skip,
}: PostListFilter = {}) {
  return prisma.post.findMany({
    where: { published: true, categoryId },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take,
    skip,
  });
}

export async function countPosts(categoryId?: number) {
  return prisma.post.count({
    where: { published: true, categoryId },
  });
}

/** Visible categories with their published post counts, for the blog filter chips. */
export async function getCategoriesWithCounts() {
  return prisma.category.findMany({
    where: { id: { not: 1 } },
    include: { _count: { select: { posts: { where: { published: true } } } } },
    orderBy: { id: "asc" },
  });
}

/**
 * Everything the post page needs. The series lists published parts, plus the
 * unpublished post being previewed when its id is given.
 */
const detailInclude = (previewId?: number) =>
  ({
    ...cardInclude,
    project: true,
    series: {
      include: {
        posts: {
          where: previewId
            ? { OR: [{ published: true }, { id: previewId }] }
            : { published: true },
          select: {
            id: true,
            slug: true,
            title: true,
            esTitle: true,
            category: { select: { key: true } },
          },
          orderBy: [{ seriesOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    },
  }) satisfies Prisma.PostInclude;

/**
 * A published post by its slug, or null. Wrapped in `cache` so generateMetadata and
 * the page share one query per request.
 */
export const getPostBySlug = cache(async (slug: string) => {
  return prisma.post.findFirst({
    where: { slug, published: true },
    include: detailInclude(),
  });
});

export type PostDetailData = NonNullable<
  Awaited<ReturnType<typeof getPostBySlug>>
>;

export async function getRelatedPosts(post: PostDetailData, limit = 3) {
  const tagIds = post.tags.map((tag) => tag.id);
  const candidates = await prisma.post.findMany({
    where: {
      id: { not: post.id },
      published: true,
      OR: [
        { categoryId: post.categoryId },
        ...(tagIds.length ? [{ tags: { some: { id: { in: tagIds } } } }] : []),
      ],
    },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return rankRelated(post, candidates, limit);
}

export async function getPostStats(postId: number) {
  const visitorId = await getVisitorId();
  const [post, likes, liked] = await Promise.all([
    prisma.post.findUnique({
      where: { id: postId },
      select: { views: true, shares: true },
    }),
    prisma.postLike.count({ where: { postId } }),
    visitorId
      ? prisma.postLike.count({ where: { postId, visitorId } })
      : Promise.resolve(0),
  ]);
  return {
    views: post?.views ?? 0,
    shares: post?.shares ?? 0,
    likes,
    liked: liked > 0,
  };
}

export type PostStats = Awaited<ReturnType<typeof getPostStats>>;

// Admin-only reads.

/** Every post, published or not, for the dashboard list. */
export async function getAdminPosts() {
  await requireAdmin();
  return prisma.post.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * A post in any state for the preview page. Returns null for non-admins, so
 * they get the same 404 as for a post that does not exist.
 */
export const getPostForPreview = cache(async (id: number) => {
  if (!(await getAdminSession())) return null;
  return prisma.post.findUnique({
    where: { id },
    include: detailInclude(id),
  });
});

export async function getPostForEdit(id: number) {
  await requireAdmin();
  return prisma.post.findUnique({
    where: { id },
    include: { ...cardInclude, project: true, series: true },
  });
}

export async function getPostAnalytics() {
  await requireAdmin();
  const posts = await prisma.post.findMany({
    select: {
      id: true,
      title: true,
      views: true,
      shares: true,
      category: { select: { name: true } },
      _count: { select: { likes: true } },
    },
    orderBy: { views: "desc" },
  });
  return posts.map(({ _count, ...post }) => ({ ...post, likes: _count.likes }));
}
