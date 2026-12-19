import { getFormatter, getTranslations } from "next-intl/server";
import { compileMDX } from "next-mdx-remote/rsc";
import { Suspense } from "react";
import rehypeSlug from "rehype-slug";

import { getMDXComponents } from "@/app/[locale]/mdx-components";
import SectionMark from "@/components/section-mark";
import { site } from "@/config/site";
import { getPostStats, type PostDetailData } from "@/lib/post-queries";
import { localizePost } from "@/lib/post-utils";
import { Link } from "@/navigation";

import FiledUnder from "../../../components/filed-under";
import { extractHeadings } from "../lib/extract-headings";
import PostInteractions from "./post-interactions";
import ProjectPanel from "./project-panel";
import ReadingProgress from "./reading-progress";
import RelatedPosts from "./related-posts";
import { SeriesOverview, SeriesPager } from "./series";

type Props = {
  locale: string;
  post: PostDetailData;
  /** Hides likes, shares and views, which only work on published posts. */
  preview?: boolean;
};

async function renderMdx(source: string) {
  try {
    const { content } = await compileMDX({
      source,
      options: {
        parseFrontmatter: false,
        mdxOptions: { rehypePlugins: [rehypeSlug] },
      },
      components: getMDXComponents(),
    });
    return content;
  } catch (error) {
    // A broken post body shouldn't take down the whole page.
    console.error("MDX compilation failed", error);
    return null;
  }
}

const PostDetail = async ({ locale, post, preview = false }: Props) => {
  const t = await getTranslations();
  const format = await getFormatter();
  const { title, description, content } = localizePost(post, locale);
  const headings = extractHeadings(content).filter(
    (heading) => heading.level === 2 || heading.level === 3,
  );
  const [body, stats] = await Promise.all([
    renderMdx(content),
    preview ? null : getPostStats(post.id),
  ]);

  return (
    <>
      <ReadingProgress label={t("Post.backToTop")} />
      <Link
        href={`/blog/${post.category.key}`}
        className="link-print small-caps text-sm text-primary"
      >
        ← {t(`HomePage.section${post.category.translationKey}Title`)}
      </Link>
      <h1 className="mt-4 font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">
        {title}
      </h1>
      <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-sm text-muted-foreground">
        <time dateTime={post.createdAt.toISOString()}>
          {format.dateTime(post.createdAt, {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </time>
        <span aria-hidden>·</span>
        <span>{post.readingTime}</span>
        <span aria-hidden>·</span>
        <span>{t("Post.by", { author: site.author })}</span>
      </div>

      <p className="mt-8 text-xl text-muted-foreground text-balance">
        {description}
      </p>

      {stats && (
        <PostInteractions postId={post.id} title={title} initial={stats} />
      )}

      {post.project && <ProjectPanel project={post.project} locale={locale} />}
      {post.series && (
        <SeriesOverview series={post.series} postId={post.id} locale={locale} />
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="order-2 min-w-0 lg:order-1">
          {body ?? (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 p-4 text-sm text-destructive"
            >
              {t("Post.renderError")}
            </p>
          )}
          <FiledUnder
            items={post.tags.map((tag) => tag.name)}
            className="mt-12"
          />
        </div>

        {headings.length > 0 && (
          <aside className="order-1 lg:order-2">
            <nav
              aria-label={t("Post.contents")}
              className="rounded-xl border border-border p-5 lg:sticky lg:top-24"
            >
              <p className="small-caps text-sm text-muted-foreground">
                {t("Post.contents")}
              </p>
              <ol className="mt-3 space-y-2">
                {headings.map((heading, index) => (
                  <li
                    key={heading.id}
                    className={heading.level === 3 ? "pl-3" : undefined}
                  >
                    <a
                      href={`#${heading.id}`}
                      className="block text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <span className="mr-2 font-mono text-xs text-foreground/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        )}
      </div>

      {post.series && (
        <SeriesPager series={post.series} postId={post.id} locale={locale} />
      )}

      <Suspense fallback={null}>
        <RelatedPosts post={post} locale={locale} />
      </Suspense>

      <SectionMark className="mt-20 mb-8" />
      <div className="text-center">
        <Link href="/blog" className="link-print text-sm text-muted-foreground">
          ← {t("Common.backToAllPostsBtn")}
        </Link>
      </div>
    </>
  );
};

export default PostDetail;
