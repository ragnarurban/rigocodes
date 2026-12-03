"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Link } from "@/navigation";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: Props) {
  const t = useTranslations("Errors");
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  useEffect(() => {
    // TODO: report to an error tracking service (e.g. Sentry).
    console.error(error);
  }, [error]);

  return (
    <section
      className="container-prose py-24 text-center md:py-32"
      role="alert"
    >
      <p className="font-mono text-sm text-destructive">500</p>
      <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight md:text-5xl">
        {t("errorTitle")}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        {t("errorDesc")}
      </p>
      {digest && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          {t("errorRef", { digest })}
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>{t("retry")}</Button>
        <Button variant="outline" asChild>
          <Link href="/">{t("backHome")}</Link>
        </Button>
      </div>
    </section>
  );
}
