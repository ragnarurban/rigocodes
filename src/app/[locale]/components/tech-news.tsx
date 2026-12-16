import { ArrowUpRight, Newspaper } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/navigation";

const TechNews = async () => {
  const t = await getTranslations("HomePage");
  return (
    <section className="container-prose py-4 md:py-6">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 small-caps text-sm text-primary">
            <Newspaper className="h-4 w-4" /> {t("newsSubtitle")}
          </p>
          <h2 className="mt-4 font-heading text-3xl font-semibold md:text-4xl">
            {t("newsTitle")}
          </h2>
          <p className="mt-4 text-muted-foreground">{t("newsDescription")}</p>
        </div>
        <Button asChild variant="link">
          <Link href="/news">
            {t("newsBtn")} <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default TechNews;
