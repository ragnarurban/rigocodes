import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getPostForPreview } from "@/lib/post-queries";
import { localizePost, postHref } from "@/lib/post-utils";
import { redirect } from "@/navigation";

import PostDetail from "../../blog/[category]/[slug]/components/post-detail";

import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

/** The post, or null when it doesn't exist or the visitor isn't the admin. */
async function loadPost(id: string) {
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) return null;
  return getPostForPreview(postId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const post = await loadPost(id);
  return {
    title: post ? localizePost(post, locale).title : undefined,
    robots: { index: false, follow: false },
  };
}

const Page = async ({ params }: Props) => {
  const { locale, id } = await params;
  const post = await loadPost(id);

  if (!post) notFound();
  if (post.published) redirect({ href: postHref(post), locale });

  const t = await getTranslations("Post");

  return (
    <article className="mx-auto w-full max-w-5xl px-5 py-16 md:py-24">
      <p
        role="status"
        className="mb-8 rounded-md border border-primary/40 bg-primary/10 p-4 text-sm text-primary"
      >
        {t("previewNotice")}
      </p>
      <PostDetail post={post} locale={locale} preview />
    </article>
  );
};

export default Page;
