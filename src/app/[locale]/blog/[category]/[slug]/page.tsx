import { notFound } from "next/navigation";
import { Suspense } from "react";

import PostListSkeleton from "@/components/post-list-skeleton";
import { getPostBySlug } from "@/lib/post-queries";
import { localizePost, postHref } from "@/lib/post-utils";
import { permanentRedirect } from "@/navigation";

import PostDetail from "./components/post-detail";

import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string; category: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const { title, description } = localizePost(post, locale);
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${postHref(post)}` },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.createdAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      tags: post.tags.map((tag) => tag.name),
    },
  };
}

const Page = async ({ params }: Props) => {
  const { locale, category, slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  // Old or mistyped category in the URL: send readers to the canonical one.
  if (post.category.key !== category) {
    permanentRedirect({ href: postHref(post), locale });
  }

  return (
    <article className="mx-auto w-full max-w-5xl px-5 py-16 md:py-24">
      <Suspense fallback={<PostListSkeleton />}>
        <PostDetail post={post} locale={locale} />
      </Suspense>
    </article>
  );
};

export default Page;
