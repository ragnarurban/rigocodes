// Seeds the local SQLite database used by `pnpm dev`. Safe to run repeatedly:
// categories and the admin account are upserted, sample content is only
// created when the database has no posts yet.
import { hashPassword } from "better-auth/crypto";

import { isLocalDb } from "../src/lib/local-db";
import { newsSources } from "../src/lib/news/sources";
import prisma from "../src/lib/prisma";
import { mockPosts, mockSeries } from "./mocks/blog";
import { mockNews } from "./mocks/news";

if (!isLocalDb()) {
  throw new Error("seed-local only runs with LOCAL_DB=1 (use `pnpm dev`).");
}

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminEmail || !adminPassword) {
  throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set.");
}

// Id 1 is the hidden "uncategorized" bucket (getCategories skips it). Keys
// match the icons in category-list.tsx; translation keys match
// HomePage.section<Key>Title in messages/*.json.
const categories = [
  {
    id: 1,
    key: "uncategorized",
    name: "Uncategorized",
    translationKey: "Uncat",
  },
  {
    id: 2,
    key: "web-development",
    name: "Web Development",
    translationKey: "WebDev",
  },
  {
    id: 3,
    key: "game-development",
    name: "Game Development",
    translationKey: "GameDev",
  },
  { id: 4, key: "showcase", name: "Showcase", translationKey: "Showcase" },
];

async function seedCategories() {
  for (const { id, ...data } of categories) {
    await prisma.category.upsert({
      where: { key: data.key },
      update: data,
      create: { id, ...data, active: true },
    });
  }
}

async function seedAdmin(email: string, password: string) {
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      id: "local-admin",
      name: "Local Admin",
      email,
      emailVerified: true,
    },
  });

  // Re-hash every run so changing ADMIN_PASSWORD takes effect immediately.
  const hash = await hashPassword(password);
  const account = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  if (account) {
    await prisma.account.update({
      where: { id: account.id },
      data: { password: hash },
    });
  } else {
    await prisma.account.create({
      data: {
        id: "local-admin-credential",
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: hash,
      },
    });
  }
}

async function seedSampleContent() {
  if ((await prisma.post.count()) > 0) return;

  await prisma.post.create({
    data: {
      slug: "hello-local-dev",
      title: "Hello, local dev",
      description: "A sample post seeded into the local SQLite database.",
      esTitle: "Hola, entorno local",
      esDesc: "Un post de ejemplo cargado en la base SQLite local.",
      readingTime: "1 min",
      published: true,
      publishedAt: new Date(),
      categoryId: 2,
      content: [
        "## What is this?",
        "",
        "This post was created by `scripts/seed-local.ts` so the blog has something to show.",
        "",
        "## Next steps",
        "",
        "Sign in at `/admin` and edit or delete it.",
      ].join("\n"),
      esBody: [
        "## ¿Qué es esto?",
        "",
        "Este post lo creó `scripts/seed-local.ts` para que el blog tenga contenido.",
        "",
        "## Próximos pasos",
        "",
        "Iniciá sesión en `/admin` y editalo o borralo.",
      ].join("\n"),
      tags: {
        create: [
          { name: "nextjs", translationKey: "nextjs" },
          { name: "sqlite", translationKey: "sqlite" },
        ],
      },
    },
  });

  await prisma.message.create({
    data: {
      name: "Sample Visitor",
      title: "Sample message",
      email: "visitor@example.com",
      message: "This is a seeded contact message for the admin inbox.",
    },
  });

  await prisma.suggestion.create({
    data: {
      topic: "Sample topic suggestion",
      categoryId: 3,
      details: "This is a seeded topic suggestion for the admin area.",
      email: "visitor@example.com",
    },
  });
}

// Mocks for the redesign's pages. Each group only runs when its own table is
// empty, so existing local databases get them once and later edits stick.
async function seedBlogMocks() {
  if ((await prisma.series.count()) > 0) return;

  // One transaction, so a failed run leaves nothing behind and is retried.
  await prisma.$transaction(async (tx) => {
    for (const series of mockSeries) {
      await tx.series.upsert({
        where: { slug: series.slug },
        update: {},
        create: series,
      });
    }

    for (const mock of mockPosts) {
      if (await tx.post.findFirst({ where: { slug: mock.slug } })) continue;

      const createdAt = new Date(Date.now() - mock.daysAgo * 86_400_000);
      const post = await tx.post.create({
        data: {
          slug: mock.slug,
          title: mock.title,
          description: mock.description,
          content: mock.content,
          esTitle: mock.esTitle,
          esDesc: mock.esDesc,
          esBody: mock.esBody,
          readingTime: mock.readingTime,
          views: mock.views,
          shares: mock.shares,
          createdAt,
          published: true,
          publishedAt: createdAt,
          category: { connect: { key: mock.category } },
          tags: {
            connectOrCreate: mock.tags.map((name) => ({
              where: { name },
              create: { name, translationKey: name },
            })),
          },
          ...(mock.series && {
            series: { connect: { slug: mock.series.slug } },
            seriesOrder: mock.series.order,
          }),
          ...(mock.project && { project: { create: mock.project } }),
        },
      });

      await tx.postLike.createMany({
        data: Array.from({ length: mock.likes }, (_, i) => ({
          postId: post.id,
          visitorId: `mock-visitor-${i}`,
        })),
      });
    }
  });
}

async function seedNewsMocks() {
  if ((await prisma.newsItem.count()) > 0) return;

  const sourceIds = new Map<string, number>();
  for (const { format: _format, security: _security, ...row } of newsSources) {
    const source = await prisma.newsSource.upsert({
      where: { key: row.key },
      update: row,
      create: { ...row, lastFetchedAt: new Date() },
    });
    sourceIds.set(row.key, source.id);
  }

  for (const [index, mock] of mockNews.entries()) {
    const source = newsSources.find((s) => s.key === mock.source);
    const sourceId = sourceIds.get(mock.source);
    if (!source || !sourceId) {
      throw new Error(`Unknown mock news source: ${mock.source}`);
    }
    await prisma.newsItem.create({
      data: {
        sourceId,
        url: `${source.website}#mock-${index}`,
        title: mock.title,
        summary: mock.summary,
        topic: mock.topic ?? source.topic,
        security: mock.security ?? source.security ?? false,
        publishedAt: new Date(Date.now() - mock.hoursAgo * 3_600_000),
      },
    });
  }
}

async function main(email: string, password: string) {
  await seedCategories();
  await seedAdmin(email, password);
  await seedSampleContent();
  await seedBlogMocks();
  await seedNewsMocks();
  console.log("[seed-local] Local database seeded.");
}

main(adminEmail, adminPassword)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
