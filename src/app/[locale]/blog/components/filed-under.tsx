import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type Props = {
  items: string[];
  /** Message key in the Post namespace for the lead-in, e.g. "filed under". */
  label?: "filedUnder" | "builtWith";
  className?: string;
};

/** A single small-caps line, "filed under typescript, zod", instead of badges. */
const FiledUnder = ({ items, label = "filedUnder", className }: Props) => {
  const t = useTranslations("Post");
  if (items.length === 0) return null;

  return (
    <p className={cn("small-caps text-sm text-muted-foreground", className)}>
      {t(label)} <span className="text-foreground/80">{items.join(", ")}</span>
    </p>
  );
};

export default FiledUnder;
