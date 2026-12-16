import "server-only";

import { cache } from "react";

import { rankRelated } from "./post-utils";
import prisma from "./prisma";
import { requireAdmin } from "./require-admin";
import { getVisitorId } from "./visitor";

// Read queries for posts. They live outside the "use server" files so they
// are not exposed as server actions. Errors are not swallowed: a failing
// query reaches the nearest error.tsx instead of looking like an empty list.

const cardInclude = { category: true, tags: true } as const;

export type PostCardData = Awaited<ReturnType<typeof getPosts>>[number];

type PostListFilter = {
  categoryId?: number;
  take?: number;
  skip?: number;
};

export async function getPosts({
  categoryId,
  take,
  skip,
}: PostListFilter = {}) {
  return prisma.post.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take,
    skip,
  });
}

export async function countPosts(categoryId?: number) {
  return prisma.post.count({
    where: categoryId ? { categoryId } : undefined,
  });
}

/** Visible categories with their post counts, for the blog filter chips. */
export async function getCategoriesWithCounts() {
  return prisma.category.findMany({
    where: { id: { not: 1 } },
    include: { _count: { select: { posts: true } } },
    orderBy: { id: "asc" },
  });
}

/**
 * Everything the post page needs. Wrapped in `cache` so generateMetadata and
 * the page share one query per request.
 */
export const getPostBySlug = cache(async (slug: string) => {
  return prisma.post.findFirst({
    where: { slug },
    include: {
      ...cardInclude,
      project: true,
      series: {
        include: {
          posts: {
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
    },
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
