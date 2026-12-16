import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { splitList } from "@/lib/post-utils";

import FiledUnder from "../../../components/filed-under";

import type { PostDetailData } from "@/lib/post-queries";

type Props = {
  project: NonNullable<PostDetailData["project"]>;
  locale: string;
};

/** Status, stack, highlights and links for showcase posts. */
const ProjectPanel = async ({ project, locale }: Props) => {
  const t = await getTranslations("Post");
  const stack = splitList(project.stack);
  const highlights = splitList(
    (locale === "es" && project.esHighlights) || project.highlights,
    "\n",
  );

  return (
    <section
      aria-label={t("project")}
      className="mt-10 grid gap-6 rounded-xl border border-border p-6 md:grid-cols-[1fr_auto]"
    >
      <div className="space-y-4">
        <p className="small-caps text-sm text-muted-foreground">
          <span className="font-semibold text-primary">
            {t(`status${project.status}`)}
          </span>
          {project.role && <> · {project.role}</>}
          {project.year && <> · {project.year}</>}
        </p>
        <FiledUnder items={stack} label="builtWith" />
        {highlights.length > 0 && (
          <ul className="grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
            {highlights.map((highlight) => (
              <li key={highlight}>→ {highlight}</li>
            ))}
          </ul>
        )}
      </div>
      {(project.demoUrl || project.repoUrl) && (
        <div className="flex flex-row gap-3 md:flex-col">
          {project.demoUrl && (
            <Button asChild size="sm">
              <a href={project.demoUrl} target="_blank" rel="noreferrer">
                <ExternalLink /> {t("demo")}
              </a>
            </Button>
          )}
          {project.repoUrl && (
            <Button asChild size="sm" variant="outline">
              <a href={project.repoUrl} target="_blank" rel="noreferrer">
                <Image
                  src="/github.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="size-3.5 dark:invert"
                />
                {t("source")}
              </a>
            </Button>
          )}
        </div>
      )}
    </section>
  );
};

export default ProjectPanel;
