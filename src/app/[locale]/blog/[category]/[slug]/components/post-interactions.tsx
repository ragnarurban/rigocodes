"use client";

import { Check, Eye, Heart, Link as LinkIcon, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toggleLike, trackShare, trackView } from "@/lib/interaction";
import { cn } from "@/lib/utils";

import type { PostStats } from "@/lib/post-queries";

type Props = {
  postId: number;
  title: string;
  initial: PostStats;
};

const pill =
  "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors";

/** Counts a view once per browser session, so reloads don't inflate it. */
function shouldCountView(postId: number) {
  try {
    const key = `viewed:${postId}`;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage unavailable (private mode): count it.
  }
  return true;
}

const PostInteractions = ({ postId, title, initial }: Props) => {
  const t = useTranslations("Post");
  const [stats, setStats] = useState(initial);
  const [copied, setCopied] = useState(false);
  const [isLiking, startLike] = useTransition();
  const viewTracked = useRef(false);

  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    if (!shouldCountView(postId)) return;
    trackView(postId).then((views) => {
      if (views !== null) setStats((s) => ({ ...s, views }));
    });
  }, [postId]);

  const onLike = () => {
    const previous = stats;
    // Optimistic: flip immediately, reconcile with the server's count.
    setStats((s) => ({
      ...s,
      liked: !s.liked,
      likes: s.likes + (s.liked ? -1 : 1),
    }));
    startLike(async () => {
      const result = await toggleLike(postId);
      if (result) {
        setStats((s) => ({ ...s, ...result }));
      } else {
        setStats(previous);
        toast.error(t("actionFailed"));
      }
    });
  };

  const share = async (kind: "x" | "linkedin" | "copy") => {
    const url = window.location.href;
    if (kind === "x") {
      window.open(
        `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else if (kind === "linkedin") {
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {
        toast.error(t("copyFailed"));
        return;
      }
    }
    const shares = await trackShare(postId);
    if (shares !== null) setStats((s) => ({ ...s, shares }));
  };

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onLike}
        disabled={isLiking}
        aria-pressed={stats.liked}
        className={cn(
          pill,
          stats.liked
            ? "border-primary bg-primary/10 text-primary"
            : "border-border hover:border-primary",
        )}
      >
        <Heart className={cn("h-4 w-4", stats.liked && "fill-current")} />
        <span className="font-medium">{stats.likes}</span>
        <span className="hidden text-muted-foreground sm:inline">
          {t("like")}
        </span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(pill, "border-border hover:border-primary")}
          >
            <Share2 className="h-4 w-4" />
            <span className="font-medium">{stats.shares}</span>
            <span className="hidden text-muted-foreground sm:inline">
              {t("share")}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuItem onClick={() => share("x")}>
            {t("shareOnX")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => share("linkedin")}>
            {t("shareOnLinkedIn")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(event) => {
              // Keep the menu open long enough to show the "copied" state.
              event.preventDefault();
              share("copy");
            }}
          >
            {copied ? (
              <Check className="h-4 w-4 text-primary" />
            ) : (
              <LinkIcon className="h-4 w-4" />
            )}
            {copied ? t("copied") : t("copyLink")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span className="ml-auto inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Eye className="h-4 w-4" />
        {t("views", { count: stats.views })}
      </span>
    </div>
  );
};

export default PostInteractions;
