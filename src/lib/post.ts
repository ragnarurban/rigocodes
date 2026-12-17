"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";

import { localizePost, postHref, slugify } from "./post-utils";
import prisma from "./prisma";
import { requireAdmin } from "./require-admin";

import type { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import type { Prisma } from "@/generated/prisma/client";

// Post server actions. Read queries live in post-queries.ts.

const schema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(3).max(120),
  category: z.string().trim().min(1),
  description: z
    .string()
    .trim()
    .min(10, {
      message: "Please write a longer description for your post",
    })
    .max(2000),
  content: z
    .string()
    .trim()
    .min(10, {
      message: "Please write a longer content for your post",
    })
    .max(9000),
  createdAt: z.date(),
  tags: z.string().trim().min(3).max(120),
  readingTime: z.string().trim().min(3).max(120),
  esTitle: z.string().trim().min(3).max(120),
  esDesc: z
    .string()
    .trim()
    .min(10, {
      message: "Please write a longer translated description for your post",
    })
    .max(2000),
  esBody: z
    .string()
    .trim()
    .min(10, {
      message: "Please write a longer translated content for your post",
    })
    .max(9000),
});

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || null);

const optionalUrl = z
  .union([z.literal(""), z.url({ protocol: /^https?$/ })])
  .optional()
  .transform((value) => value || null);

// Series and project fields from the editor's "Extras" section.
const extrasSchema = z.object({
  seriesTitle: optionalText(120),
  seriesEsTitle: optionalText(120),
  seriesOrder: z.coerce.number().int().min(1).max(999).optional(),
  hasProject: z.literal("on").optional(),
  projectStatus: z.enum(["LIVE", "IN_PROGRESS", "ARCHIVED"]).optional(),
  projectRole: optionalText(80),
  projectYear: z.coerce.number().int().min(1990).max(2100).optional(),
  projectStack: z.string().trim().max(300).optional().default(""),
  projectHighlights: z.string().trim().max(2000).optional().default(""),
  projectEsHighlights: optionalText(2000),
  projectDemoUrl: optionalUrl,
  projectRepoUrl: optionalUrl,
});

type Extras = z.infer<typeof extrasSchema>;

/** Reads the extras from FormData, treating empty inputs as missing. */
function parseExtras(formData: FormData) {
  const raw: Record<string, string> = {};
  for (const key of Object.keys(extrasSchema.shape)) {
    const value = formData.get(key);
    if (typeof value === "string" && value.trim() !== "") raw[key] = value;
  }
  return extrasSchema.safeParse(raw);
}

async function applyExtras(
  tx: Prisma.TransactionClient,
  postId: number,
  extras: Extras,
) {
  let seriesId: number | null = null;
  if (extras.seriesTitle) {
    const slug = slugify(extras.seriesTitle);
    const series = await tx.series.upsert({
      where: { slug },
      update: {
        title: extras.seriesTitle,
        ...(extras.seriesEsTitle ? { esTitle: extras.seriesEsTitle } : {}),
      },
      create: {
        slug,
        title: extras.seriesTitle,
        esTitle: extras.seriesEsTitle,
      },
    });
    seriesId = series.id;
  }
  await tx.post.update({
    where: { id: postId },
    data: {
      seriesId,
      seriesOrder: seriesId ? (extras.seriesOrder ?? 1) : null,
    },
  });

  if (!extras.hasProject) {
    await tx.project.deleteMany({ where: { postId } });
    return;
  }
  const project = {
    status: extras.projectStatus ?? "IN_PROGRESS",
    role: extras.projectRole,
    year: extras.projectYear ?? null,
    stack: extras.projectStack,
    highlights: extras.projectHighlights,
    esHighlights: extras.projectEsHighlights,
    demoUrl: extras.projectDemoUrl,
    repoUrl: extras.projectRepoUrl,
  };
  await tx.project.upsert({
    where: { postId },
    update: project,
    create: { postId, ...project },
  });
}

function parseTags(s: string) {
  return [
    ...new Set(
      s
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ];
}

function parsePostForm(formData: FormData) {
  const {
    slug,
    title,
    description,
    category,
    createdAt,
    readingTime,
    tags,
    content,
    esTitle,
    esDesc,
    esBody,
  } = Object.fromEntries(formData);

  return schema.safeParse({
    slug: slug || slugify(String(title ?? "")),
    title,
    description,
    category,
    createdAt: new Date(createdAt as string),
    readingTime,
    tags,
    content,
    esTitle,
    esDesc,
    esBody,
  });
}

function revalidatePosts() {
  revalidatePath("/[locale]", "layout");
}

export const createPost = async (_prevState: unknown, formData: FormData) => {
  await requireAdmin();

  const parsed = parsePostForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const extras = parseExtras(formData);
  if (!extras.success) {
    return { error: extras.error.issues[0]?.message ?? "Invalid extras" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const post = await tx.post.create({
        data: {
          title: parsed.data.title,
          slug: parsed.data.slug,
          description: parsed.data.description,
          category: { connect: { key: parsed.data.category } },
          content: parsed.data.content,
          createdAt: parsed.data.createdAt,
          readingTime: parsed.data.readingTime,
          tags: {
            connectOrCreate: parseTags(parsed.data.tags).map((name) => ({
              where: { name },
              create: { name, translationKey: name },
            })),
          },

          esTitle: parsed.data.esTitle,
          esDesc: parsed.data.esDesc,
          esBody: parsed.data.esBody,
        },
      });
      await applyExtras(tx, post.id, extras.data);
    });

    revalidatePosts();
    return { success: "Form submitted!" };
  } catch (e: unknown) {
    const errorObject = e as PrismaClientKnownRequestError;
    return {
      error: `API ERROR: ${errorObject?.meta?.originalMessage ?? errorObject?.message}`,
    };
  }
};

export const editPost = async (_prevState: unknown, formData: FormData) => {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Post ID is required" };
  }

  const parsed = parsePostForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const extras = parseExtras(formData);
  if (!extras.success) {
    return { error: extras.error.issues[0]?.message ?? "Invalid extras" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.post.update({
        where: { id },
        data: {
          title: parsed.data.title,
          slug: parsed.data.slug,
          description: parsed.data.description,
          category: { connect: { key: parsed.data.category } },
          content: parsed.data.content,
          createdAt: parsed.data.createdAt,
          readingTime: parsed.data.readingTime,
          tags: {
            set: [],
            connectOrCreate: parseTags(parsed.data.tags).map((name) => ({
              where: { name },
              create: { name, translationKey: name },
            })),
          },

          esTitle: parsed.data.esTitle,
          esDesc: parsed.data.esDesc,
          esBody: parsed.data.esBody,
        },
      });
      await applyExtras(tx, id, extras.data);
    });

    revalidatePosts();
    return { success: "Form submitted!" };
  } catch (e: unknown) {
    const errorObject = e as PrismaClientKnownRequestError;
    return {
      error: `API ERROR: ${errorObject?.meta?.originalMessage ?? errorObject?.message}`,
    };
  }
};

type ActionResult = { success?: string; error?: string };

const postIdSchema = z.number().int().positive();

/** Publishes or unpublishes a post. publishedAt keeps the first publication. */
export const setPostPublished = async (
  id: number,
  published: boolean,
): Promise<ActionResult> => {
  await requireAdmin();

  const parsed = z
    .object({ id: postIdSchema, published: z.boolean() })
    .safeParse({ id, published });
  if (!parsed.success) return { error: "Invalid input" };

  try {
    const post = await prisma.post.findUnique({
      where: { id: parsed.data.id },
      select: { publishedAt: true },
    });
    if (!post) return { error: "Post not found." };

    await prisma.post.update({
      where: { id: parsed.data.id },
      data: parsed.data.published
        ? { published: true, publishedAt: post.publishedAt ?? new Date() }
        : { published: false },
    });
    revalidatePosts();
    return {
      success: parsed.data.published ? "Post published." : "Post unpublished.",
    };
  } catch (error) {
    console.error("setPostPublished failed", error);
    return { error: "Error while updating post." };
  }
};

/** Deletes an unpublished post. Published posts must be unpublished first. */
export const deletePost = async (id: number): Promise<ActionResult> => {
  await requireAdmin();

  const parsed = postIdSchema.safeParse(id);
  if (!parsed.success) return { error: "Invalid input" };

  try {
    // The condition is part of the delete, so a post published in the
    // meantime (e.g. from another tab) is never removed.
    const { count } = await prisma.post.deleteMany({
      where: { id: parsed.data, published: false },
    });
    if (count === 0) {
      return {
        error: "Post not found or still published. Unpublish it first.",
      };
    }
    revalidatePosts();
    return { success: "Post deleted." };
  } catch (error) {
    console.error("deletePost failed", error);
    return { error: "Error while deleting post." };
  }
};

export type SearchResult = {
  href: string;
  title: string;
  category: string;
};

const searchSchema = z.object({
  query: z.string().trim().min(2).max(80),
  locale: z.enum(["en", "es"]),
});

/**
 * Case-insensitive title/description search over published posts in both languages for the
 * navbar. Raw SQL so it behaves the same on Postgres and local SQLite.
 */
export const searchPosts = async (
  query: string,
  locale: string,
): Promise<SearchResult[]> => {
  const parsed = searchSchema.safeParse({ query, locale });
  if (!parsed.success) return [];

  const escaped = parsed.data.query.toLowerCase().replace(/[\\%_]/g, "\\$&");
  const pattern = `%${escaped}%`;

  try {
    const matches = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM "Post"
      WHERE published AND (
        LOWER(title) LIKE ${pattern} ESCAPE '\\'
        OR LOWER(description) LIKE ${pattern} ESCAPE '\\'
        OR LOWER(COALESCE("esTitle", '')) LIKE ${pattern} ESCAPE '\\'
        OR LOWER(COALESCE("esDesc", '')) LIKE ${pattern} ESCAPE '\\'
      )
      ORDER BY "createdAt" DESC
      LIMIT 5
    `;
    if (matches.length === 0) return [];

    const posts = await prisma.post.findMany({
      where: { id: { in: matches.map((m) => Number(m.id)) } },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
    return posts.map((post) => ({
      href: postHref(post),
      title: localizePost(post, parsed.data.locale).title,
      category: post.category.name,
    }));
  } catch (error) {
    console.error("searchPosts failed", error);
    return [];
  }
};
