import { getTranslations } from "next-intl/server";

import { getRelatedPosts, type PostDetailData } from "@/lib/post-queries";
import { localizePost, postHref } from "@/lib/post-utils";
import { Link } from "@/navigation";

type Props = {
  post: PostDetailData;
  locale: string;
};

const RelatedPosts = async ({ post, locale }: Props) => {
  const related = await getRelatedPosts(post, 3);
  if (related.length === 0) return null;
  const t = await getTranslations();

  return (
    <section className="mt-16" aria-labelledby="related-posts">
      <h2
        id="related-posts"
        className="font-heading text-2xl font-semibold tracking-tight"
      >
        {t("Post.related")}
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {related.map((item) => {
          const { title, description } = localizePost(item, locale);
          return (
            <Link
              key={item.id}
              href={postHref(item)}
              className="group rounded-xl border border-border p-5 hover:border-primary"
            >
              <span className="small-caps text-sm text-muted-foreground">
                {t(`HomePage.section${item.category.translationKey}Title`)}
              </span>
              <span className="mt-2 block font-heading text-lg leading-snug font-semibold group-hover:text-primary">
                {title}
              </span>
              <span className="mt-2 line-clamp-2 block text-sm text-muted-foreground">
                {description}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default RelatedPosts;
