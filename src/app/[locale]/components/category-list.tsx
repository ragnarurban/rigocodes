import {
  ArrowUpRight,
  Code2,
  Folder,
  Gamepad2,
  type LucideIcon,
  Sparkles,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { getCategories } from "@/lib/category";
import { cn } from "@/lib/utils";
import { Link } from "@/navigation";

const icons: Record<string, LucideIcon> = {
  "web-development": Code2,
  "game-development": Gamepad2,
  showcase: Sparkles,
};

const columns: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
};

const CategoryList = async () => {
  const t = await getTranslations("HomePage");
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <section className="container-prose py-4 md:py-6">
      <div className="mb-10">
        <p className="small-caps text-sm text-muted-foreground">
          {t("sectionSubtitle")}
        </p>
        <h2 className="mt-2 font-heading text-3xl font-semibold md:text-4xl">
          {t("sectionTitle")}
        </h2>
      </div>
      <div
        className={cn(
          "grid gap-px overflow-hidden rounded-xl border border-border bg-border",
          columns[categories.length] ?? "md:grid-cols-3",
        )}
      >
        {categories.map((category) => {
          const Icon = icons[category.key] ?? Folder;
          return (
            <Link
              key={category.id}
              href={`/blog/${category.key}`}
              className="group flex flex-col gap-4 bg-background p-8 transition-colors hover:bg-muted/40"
            >
              <Icon className="h-8 w-8 text-primary" />
              <h3 className="font-heading text-2xl font-semibold">
                {t(`section${category.translationKey}Title`)}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(`section${category.translationKey}Description`)}
              </p>
              <span className="mt-auto inline-flex items-center gap-1 font-mono text-sm text-foreground">
                {t("sectionBtn")}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryList;
