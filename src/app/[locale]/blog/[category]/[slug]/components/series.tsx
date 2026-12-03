import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { localized, postHref, seriesNav } from "@/lib/post-utils";
import { Link } from "@/navigation";

import type { PostDetailData } from "@/lib/post-queries";

type Series = NonNullable<PostDetailData["series"]>;
type Part = Series["posts"][number];

type Props = {
  series: Series;
  postId: number;
  locale: string;
};

const partTitle = (part: Part, locale: string) =>
  localized(part.title, part.esTitle, locale);

/** "Series · Title · Part 2/4" box listing every part. */
export const SeriesOverview = async ({ series, postId, locale }: Props) => {
  const nav = seriesNav(series.posts, postId);
  if (!nav) return null;
  const t = await getTranslations("Post");

  return (
    <nav
      aria-label={t("seriesNav")}
      className="mt-8 rounded-xl border border-border p-5"
    >
      <p className="small-caps text-sm text-muted-foreground">
        {t("series")} · {localized(series.title, series.esTitle, locale)} ·{" "}
        {t("part", { current: nav.index + 1, total: series.posts.length })}
      </p>
      <ol className="mt-3 space-y-1.5">
        {series.posts.map((part, i) => (
          <li key={part.id} className="text-sm">
            {part.id === postId ? (
              <span className="font-medium text-primary" aria-current="page">
                {i + 1}. {partTitle(part, locale)}
              </span>
            ) : (
              <Link
                href={postHref(part)}
                className="text-muted-foreground hover:text-primary"
              >
                {i + 1}. {partTitle(part, locale)}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** Previous / next part cards at the end of the article. */
export const SeriesPager = async ({ series, postId, locale }: Props) => {
  const nav = seriesNav(series.posts, postId);
  if (!nav || (!nav.prev && !nav.next)) return null;
  const t = await getTranslations("Post");

  return (
    <nav
      aria-label={t("seriesNav")}
      className="mt-16 grid gap-4 sm:grid-cols-2"
    >
      {nav.prev ? (
        <Link
          href={postHref(nav.prev)}
          className="group rounded-xl border border-border p-5 hover:border-primary"
        >
          <span className="flex items-center gap-1 small-caps text-sm text-muted-foreground">
            <ArrowLeft className="h-3 w-3" /> {t("previousPart")}
          </span>
          <span className="mt-2 block font-heading text-lg font-semibold group-hover:text-primary">
            {partTitle(nav.prev, locale)}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {nav.next && (
        <Link
          href={postHref(nav.next)}
          className="group rounded-xl border border-border p-5 text-right hover:border-primary"
        >
          <span className="flex items-center justify-end gap-1 small-caps text-sm text-muted-foreground">
            {t("nextPart")} <ArrowRight className="h-3 w-3" />
          </span>
          <span className="mt-2 block font-heading text-lg font-semibold group-hover:text-primary">
            {partTitle(nav.next, locale)}
          </span>
        </Link>
      )}
    </nav>
  );
};
