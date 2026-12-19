"use server";
import { revalidatePath } from "next/cache";

import prisma from "./prisma";
import { requireAdmin } from "./require-admin";

// Kept apart from the public form action so the admin page does not pull it
// into the build when the feature is off.
export const deleteMessage = async (id: number) => {
  await requireAdmin();
  const message = await prisma.message.delete({
    where: {
      id,
    },
  });
  revalidatePath("/admin");
  return {
    success: `Message ${message.id} deleted succesfully`,
  };
};
