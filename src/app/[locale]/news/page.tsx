import { ArrowUpRight, Newspaper } from "lucide-react";
import { after } from "next/server";
import { getFormatter, getTranslations } from "next-intl/server";

import { refreshNewsIfStale } from "@/lib/news/ingest";
import { getNews } from "@/lib/news/queries";
import { NEWS_TOPICS, newsSources } from "@/lib/news/sources";

import NewsFeed from "./components/news-feed";
import RefreshButton from "./components/refresh-button";

import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "News" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/news` },
  };
}

const NewsPage = async () => {
  // Serve what is stored now; fetch fresh feeds after the response if stale.
  after(refreshNewsIfStale);

  const [t, format, data] = await Promise.all([
    getTranslations("News"),
    getFormatter(),
    getNews(),
  ]);

  const items = data.items.map((item) => ({
    ...item,
    dateLabel: format.dateTime(new Date(item.publishedAt), {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  }));
  const topics = NEWS_TOPICS.filter((topic) =>
    items.some((item) => item.topic === topic),
  );

  return (
    <section className="container-prose py-16 md:py-24">
      <p className="flex items-center gap-2 small-caps text-sm text-primary">
        <Newspaper className="h-4 w-4" /> {t("eyebrow")}
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="font-heading text-5xl font-semibold md:text-7xl">
            {t("title")}
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            {t("description")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-muted-foreground">
            {data.fetchedAt
              ? t("checked", {
                  date: format.dateTime(new Date(data.fetchedAt), {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })
              : t("neverChecked")}
          </span>
          <RefreshButton />
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
        <NewsFeed
          items={items}
          topics={topics}
          hasSecurity={items.some((item) => item.security)}
          unavailable={data.unavailable}
        />
        <aside>
          <div className="lg:sticky lg:top-24">
            <h2 className="small-caps text-sm text-muted-foreground">
              {t("onTheWire")}
            </h2>
            <ul className="mt-4 border-t border-border">
              {newsSources.map((source) => (
                <li key={source.key}>
                  <a
                    href={source.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 border-b border-border py-4 text-sm hover:text-primary"
                  >
                    {source.name}
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              {t("note")}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default NewsPage;
