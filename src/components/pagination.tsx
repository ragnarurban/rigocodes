import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { Link } from "@/navigation";

type Props = {
  page: number;
  totalPages: number;
  /** Builds the URL for a page, keeping any other query params. */
  hrefFor: (page: number) => string;
};

const edge =
  "inline-flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm";

/** Link-based pager, so every page is a real, shareable URL. */
const Pagination = async ({ page, totalPages, hrefFor }: Props) => {
  if (totalPages <= 1) return null;
  const t = await getTranslations("Blog");
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label={t("pagination")}
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className={cn(edge, "hover:border-primary")}
        >
          <ChevronLeft className="h-4 w-4" /> {t("prev")}
        </Link>
      ) : (
        <span className={cn(edge, "opacity-40")} aria-disabled>
          <ChevronLeft className="h-4 w-4" /> {t("prev")}
        </span>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-label={t("pageLabel", { page: p })}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-md border font-mono text-sm",
            p === page
              ? "border-primary bg-primary/10 text-primary"
              : "border-border hover:border-primary",
          )}
        >
          {p}
        </Link>
      ))}
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className={cn(edge, "hover:border-primary")}
        >
          {t("next")} <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(edge, "opacity-40")} aria-disabled>
          {t("next")} <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
};

export default Pagination;
