"use server";

import prisma from "./prisma";

// Errors propagate to the nearest error.tsx, so a database failure is never
// mistaken for "no categories" or a 404.

/** Visible categories. Id 1 is the hidden "uncategorized" bucket. */
export const getCategories = async () => {
  return prisma.category.findMany({
    where: {
      id: { not: 1 },
    },
    orderBy: { id: "asc" },
  });
};

/** A visible category by its URL key, or null. */
export const getCategory = async (key: string) => {
  return prisma.category.findFirst({
    where: {
      key,
      id: { not: 1 },
    },
  });
};
