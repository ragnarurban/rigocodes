import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/navigation";

type Props = {
  /** Category name shown in the title; omit for a generic message. */
  label?: string;
};

const EmptyCategory = async ({ label }: Props) => {
  const t = await getTranslations("Common");
  return (
    <div className="ruled rounded-xl border border-dashed border-border p-12 text-center md:p-20">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary/15 text-primary">
        <Sparkles className="h-6 w-6" />
      </div>
      <h2 className="font-heading text-3xl font-semibold">
        {label ? t("emptyCardTitleLabel", { label }) : t("emptyCardTitle")}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">
        {t("emptyCardSubtitle")}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/blog">{t("emptyCardReadBtn")}</Link>
        </Button>
        {process.env.FEATURE_SUGGEST === "true" && (
          <Button variant="link" asChild>
            <Link href="/suggest">{t("emptyCardSuggest")}</Link>
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyCategory;
