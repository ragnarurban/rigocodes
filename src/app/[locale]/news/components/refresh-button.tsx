"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "@/navigation";

/** Re-renders the page on the server, picking up anything ingested since. */
const RefreshButton = () => {
  const t = useTranslations("News");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="icon-sm"
      title={t("refresh")}
      aria-label={t("refresh")}
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw
        className={cn(isPending && "animate-spin motion-reduce:animate-none")}
      />
    </Button>
  );
};

export default RefreshButton;
