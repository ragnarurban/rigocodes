import { Newspaper } from "lucide-react";
import { useTranslations } from "next-intl";

import PostListSkeleton from "@/components/post-list-skeleton";

export default function Loading() {
  const t = useTranslations("News");
  return (
    <section className="container-prose py-16 md:py-24">
      <Newspaper className="h-8 w-8 text-primary" />
      <h1 className="mt-4 font-heading text-5xl font-semibold md:text-7xl">
        {t("title")}
        <span className="text-primary">.</span>
      </h1>
      <p className="mt-6 text-muted-foreground" role="status">
        {t("loading")}
      </p>
      <div className="mt-10">
        <PostListSkeleton rows={4} />
      </div>
    </section>
  );
}
