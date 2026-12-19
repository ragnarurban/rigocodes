"use server";

import * as z from "zod";

import prisma from "./prisma";
import { getOrCreateVisitorId } from "./visitor";

// Public reader interactions on published posts. They never throw to the
// client: a failure returns null and the UI keeps its previous numbers.

const postIdSchema = z.number().int().positive();

export async function trackView(postId: number) {
  const parsed = postIdSchema.safeParse(postId);
  if (!parsed.success) return null;
  try {
    const post = await prisma.post.update({
      where: { id: parsed.data, published: true },
      data: { views: { increment: 1 } },
      select: { views: true },
    });
    return post.views;
  } catch {
    return null;
  }
}

export async function trackShare(postId: number) {
  const parsed = postIdSchema.safeParse(postId);
  if (!parsed.success) return null;
  try {
    const post = await prisma.post.update({
      where: { id: parsed.data, published: true },
      data: { shares: { increment: 1 } },
      select: { shares: true },
    });
    return post.shares;
  } catch {
    return null;
  }
}

/** Likes or un-likes the post for the current visitor. */
export async function toggleLike(postId: number) {
  const parsed = postIdSchema.safeParse(postId);
  if (!parsed.success) return null;
  try {
    const post = await prisma.post.findUnique({
      where: { id: parsed.data, published: true },
      select: { id: true },
    });
    if (!post) return null;

    const visitorId = await getOrCreateVisitorId();
    const where = { postId_visitorId: { postId: parsed.data, visitorId } };
    const existing = await prisma.postLike.findUnique({ where });

    if (existing) {
      await prisma.postLike.delete({ where });
    } else {
      await prisma.postLike.create({
        data: { postId: parsed.data, visitorId },
      });
    }

    const likes = await prisma.postLike.count({
      where: { postId: parsed.data },
    });
    return { likes, liked: !existing };
  } catch {
    return null;
  }
}
