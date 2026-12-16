import { redirect } from "@/navigation";

type Props = {
  params: Promise<{ locale: string }>;
};

// /{locale}/admin has no page of its own; next.config.ts only redirects the
// unprefixed /admin.
export default async function AdminIndex({ params }: Props) {
  const { locale } = await params;
  redirect({ href: "/admin/posts", locale });
}
