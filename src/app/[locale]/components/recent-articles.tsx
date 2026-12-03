import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import PostListSkeleton from "@/components/post-list-skeleton";
import { getPosts } from "@/lib/post-queries";
import { Link } from "@/navigation";

import EmptyCategory from "../blog/components/empty-category";
import PostList from "../blog/components/post-list";

const RECENT = 3;

const LatestPosts = async () => {
  const posts = await getPosts({ take: RECENT });
  return <PostList posts={posts} featureFirst empty={<EmptyCategory />} />;
};

const RecentArticles = async () => {
  const t = await getTranslations("HomePage");
  return (
    <section className="container-prose py-4 md:py-6">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="small-caps text-sm text-muted-foreground">
            {t("latestSubtitle")}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold md:text-4xl">
            {t("latestTitle")}
          </h2>
        </div>
        <Link
          href="/blog"
          className="link-print shrink-0 text-sm text-muted-foreground"
        >
          {t("viewAll")} →
        </Link>
      </div>
      <Suspense fallback={<PostListSkeleton />}>
        <LatestPosts />
      </Suspense>
    </section>
  );
};

export default RecentArticles;
