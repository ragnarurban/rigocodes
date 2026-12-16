import { useFormatter, useLocale } from "next-intl";

import { localizePost, postHref } from "@/lib/post-utils";
import { cn } from "@/lib/utils";
import { Link } from "@/navigation";

import FiledUnder from "./filed-under";

import type { PostCardData } from "@/lib/post-queries";

type Props = {
  post: PostCardData;
  featured?: boolean;
};

const PostCard = ({ post, featured = false }: Props) => {
  const locale = useLocale();
  const format = useFormatter();
  const { title, description } = localizePost(post, locale);

  return (
    <Link
      href={postHref(post)}
      className="group block border-b border-border py-6 transition-colors hover:bg-muted/30"
    >
      <div className="mb-2 flex items-center gap-3 font-mono text-xs text-muted-foreground">
        <time dateTime={post.createdAt.toISOString()}>
          {format.dateTime(post.createdAt, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </time>
        <span aria-hidden>·</span>
        <span>{post.readingTime}</span>
      </div>
      <h3
        className={cn(
          "font-heading font-semibold leading-tight text-balance transition-colors group-hover:text-primary",
          featured ? "text-3xl md:text-4xl" : "text-xl md:text-2xl",
        )}
      >
        {title}
      </h3>
      <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
      <FiledUnder items={post.tags.map((tag) => tag.name)} className="mt-3" />
    </Link>
  );
};

export default PostCard;
