// Seeds the local SQLite database used by `pnpm dev`. Safe to run repeatedly:
// categories and the admin account are upserted, sample content is only
// created when the database has no posts yet.
import { hashPassword } from "better-auth/crypto";

import { isLocalDb } from "../src/lib/local-db";
import prisma from "../src/lib/prisma";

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

async function main(email: string, password: string) {
  await seedCategories();
  await seedAdmin(email, password);
  await seedSampleContent();
  console.log("[seed-local] Local database seeded.");
}

main(adminEmail, adminPassword)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
