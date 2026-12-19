"use server";
import { revalidatePath } from "next/cache";

import prisma from "./prisma";
import { requireAdmin } from "./require-admin";

// Kept apart from the public form action so the admin page does not pull it
// into the build when the feature is off.
export const deleteSuggestion = async (id: number) => {
  await requireAdmin();
  const suggestion = await prisma.suggestion.delete({
    where: {
      id,
    },
  });
  revalidatePath("/admin");
  return {
    success: `Suggestion ${suggestion.id} deleted succesfully`,
  };
};
