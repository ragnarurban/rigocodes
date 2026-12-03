import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { getCategory } from "@/lib/category";
import { countPosts, getPosts } from "@/lib/post-queries";
import { Link } from "@/navigation";

import EmptyCategory from "../components/empty-category";
import PostList from "../components/post-list";

import type { Metadata } from "next";

const LATEST = 5;

type Props = {
  params: Promise<{ locale: string; category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, category } = await params;
  const categoryData = await getCategory(category);
  if (!categoryData) return {};

  const t = await getTranslations({ locale, namespace: "HomePage" });
  return {
    title: t(`section${categoryData.translationKey}Title`),
    description: t(`section${categoryData.translationKey}Description`),
    alternates: { canonical: `/${locale}/blog/${categoryData.key}` },
  };
}

const CategoryPage = async ({ params }: Props) => {
  const { category } = await params;
  const categoryData = await getCategory(category);

  if (!categoryData) notFound();

  const [t, posts, total] = await Promise.all([
    getTranslations(),
    getPosts({ categoryId: categoryData.id, take: LATEST }),
    countPosts(categoryData.id),
  ]);
  const label = t(`HomePage.section${categoryData.translationKey}Title`);

  return (
    <section className="container-prose py-16 md:py-24">
      <Link href="/blog" className="link-print text-sm text-muted-foreground">
        ← {t("Blog.allPosts")}
      </Link>
      <h1 className="mt-4 font-heading text-5xl font-semibold tracking-tight md:text-7xl">
        {label}
        <span className="text-primary">.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        {t(`HomePage.section${categoryData.translationKey}Description`)}
      </p>

      <div className="mt-12">
        <PostList
          posts={posts}
          featureFirst
          empty={<EmptyCategory label={label} />}
        />
      </div>
      {total > LATEST && (
        <div className="mt-10 text-center">
          <Button variant="link" asChild>
            <Link href={`/blog?category=${categoryData.key}`}>
              {t("Blog.exploreAll", { count: total })}
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
};

export default CategoryPage;
