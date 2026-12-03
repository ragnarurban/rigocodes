"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

import { usePathname, useRouter } from "@/navigation";

import { Button } from "./ui/button";

const LangPicker = () => {
  const t = useTranslations("Nav");
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const nextLocale = locale === "en" ? "es" : "en";

  return (
    <Button
      variant="outline"
      size="icon-sm"
      className="font-mono"
      aria-label={t("switchLanguage", { language: nextLocale.toUpperCase() })}
      onClick={() =>
        startTransition(() => {
          router.replace(pathname, { locale: nextLocale });
        })
      }
      disabled={isPending}
    >
      {locale}
    </Button>
  );
};

export default LangPicker;
