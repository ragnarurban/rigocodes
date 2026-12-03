"use client";

import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import type { NewsEntry } from "@/lib/news/queries";

const PAGE = 20;
const ALL = "all";
const SECURITY = "security";

type Props = {
  items: (NewsEntry & { dateLabel: string })[];
  topics: string[];
  hasSecurity: boolean;
  unavailable: string[];
};

const NewsFeed = ({ items, topics, hasSecurity, unavailable }: Props) => {
  const t = useTranslations("News");
  const [filter, setFilter] = useState<string>(ALL);
  const [limit, setLimit] = useState(PAGE);

  const filters = [
    { value: ALL, label: t("all") },
    ...topics.map((topic) => ({ value: topic, label: topic })),
    ...(hasSecurity ? [{ value: SECURITY, label: t("security") }] : []),
  ];
  const visible = items.filter(
    (item) =>
      filter === ALL ||
      (filter === SECURITY ? item.security : item.topic === filter),
  );

  return (
    <div className="min-w-0">
      <div
        role="toolbar"
        aria-label={t("topics")}
        className="flex flex-wrap gap-2 border-b border-border pb-5"
      >
        {filters.map((option) => (
          <Button
            key={option.value}
            size="xs"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => {
              setFilter(option.value);
              setLimit(PAGE);
            }}
          >
            {option.value === SECURITY && <ShieldAlert />}
            {option.label}
          </Button>
        ))}
      </div>

      {unavailable.length > 0 && (
        <p
          role="status"
          className="mt-5 border-l-2 border-primary pl-4 text-sm text-muted-foreground"
        >
          {t("unavailable", { sources: unavailable.join(", ") })}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="py-16 text-muted-foreground">{t("empty")}</p>
      ) : (
        <div>
          {visible.slice(0, limit).map((item) => (
            <article key={item.id} className="border-b border-border py-6">
              <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
                <span className="text-primary">{item.source}</span>
                <time dateTime={item.publishedAt}>{item.dateLabel}</time>
                {item.security && (
                  <span className="inline-flex items-center gap-1 text-destructive">
                    <ShieldAlert className="h-3 w-3" />
                    {t("security")}
                  </span>
                )}
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4"
              >
                <h2 className="min-w-0 font-heading text-2xl leading-snug font-semibold break-words group-hover:text-primary">
                  {item.title}
                </h2>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary" />
              </a>
              {item.summary && (
                <p className="mt-3 text-sm leading-relaxed break-words text-muted-foreground">
                  {item.summary}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {limit < visible.length && (
        <div className="mt-8 text-center">
          <Button variant="outline" onClick={() => setLimit((n) => n + PAGE)}>
            {t("more")}
          </Button>
        </div>
      )}
    </div>
  );
};

export default NewsFeed;
