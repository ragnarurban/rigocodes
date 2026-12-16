import { getTranslations } from "next-intl/server";

import Pagination from "@/components/pagination";
import {
  countPosts,
  getCategoriesWithCounts,
  getPosts,
} from "@/lib/post-queries";
import { BLOG_PAGE_SIZE, paginate, parsePage } from "@/lib/post-utils";
import { cn } from "@/lib/utils";
import { Link } from "@/navigation";

import EmptyCategory from "./components/empty-category";
import PostList from "./components/post-list";

import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/blog` },
  };
}

function blogHref(category: string | null, page = 1) {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return search ? `/blog?${search}` : "/blog";
}

const Chip = ({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
}) => (
  <Link
    href={href}
    aria-current={active ? "page" : undefined}
    className={cn(
      "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-xs transition-colors",
      active
        ? "border-primary bg-primary/10 text-primary"
        : "border-border hover:border-primary",
    )}
  >
    {label}
    <span className="text-muted-foreground">{count}</span>
  </Link>
);

const BlogIndex = async ({ searchParams }: Props) => {
  const query = await searchParams;
  const t = await getTranslations();

  const [categories, total] = await Promise.all([
    getCategoriesWithCounts(),
    countPosts(),
  ]);
  // Unknown ?category= values fall back to "all" rather than an empty page.
  const active = categories.find((c) => c.key === query.category) ?? null;
  const count = active ? active._count.posts : total;
  const { page, totalPages, skip } = paginate(
    count,
    parsePage(query.page),
    BLOG_PAGE_SIZE,
  );
  const posts = await getPosts({
    categoryId: active?.id,
    take: BLOG_PAGE_SIZE,
    skip,
  });

  return (
    <section className="container-prose py-16 md:py-24">
      <p className="small-caps text-sm text-muted-foreground">
        {t("Blog.archive")}
      </p>
      <h1 className="mt-3 font-heading text-5xl font-semibold tracking-tight md:text-6xl">
        {t("Blog.allPosts")}
        <span className="text-primary">.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {t("Blog.archiveDesc")}
      </p>

      <nav
        aria-label={t("Blog.filterLabel")}
        className="mt-10 flex flex-wrap gap-2"
      >
        <Chip
          href={blogHref(null)}
          active={!active}
          label={t("Blog.all")}
          count={total}
        />
        {categories.map((category) => (
          <Chip
            key={category.id}
            href={blogHref(category.key)}
            active={active?.id === category.id}
            label={t(`HomePage.section${category.translationKey}Title`)}
            count={category._count.posts}
          />
        ))}
      </nav>

      <div className="mt-10">
        <PostList
          posts={posts}
          empty={
            <EmptyCategory
              label={
                active
                  ? t(`HomePage.section${active.translationKey}Title`)
                  : undefined
              }
            />
          }
        />
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => blogHref(active?.key ?? null, p)}
      />
    </section>
  );
};

export default BlogIndex;
