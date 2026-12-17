"use client";

import { Globe, GlobeLock, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { deletePost, setPostPublished } from "@/lib/post";

type Props = {
  id: number;
  title: string;
  published: boolean;
};

const button =
  "inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs disabled:cursor-not-allowed disabled:opacity-50";

/** Publish/unpublish and delete buttons for a row of the posts table. */
const PostActions = ({ id, title, published }: Props) => {
  const [isPending, startTransition] = useTransition();

  const run = (action: () => ReturnType<typeof deletePost>) =>
    startTransition(async () => {
      try {
        const { success, error } = await action();
        if (error) toast.error(error);
        else toast.success(success);
      } catch {
        // Network failure or expired session.
        toast.error("Something went wrong. Please try again.");
      }
    });

  const onDelete = () =>
    toast(`Delete "${title}"?`, {
      id: `delete-post-${id}`,
      description: "This can't be undone.",
      action: { label: "Delete", onClick: () => run(() => deletePost(id)) },
      cancel: { label: "Cancel", onClick: () => undefined },
    });

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() => run(() => setPostPublished(id, !published))}
        className={`${button} border-border enabled:hover:border-accent`}
      >
        {published ? (
          <GlobeLock className="h-3 w-3" />
        ) : (
          <Globe className="h-3 w-3" />
        )}
        {published ? "Unpublish" : "Publish"}
      </button>
      <button
        type="button"
        disabled={isPending || published}
        title={published ? "Unpublish the post before deleting it" : undefined}
        onClick={onDelete}
        className={`${button} border-destructive/40 text-destructive enabled:hover:bg-destructive/10`}
      >
        <Trash2 className="h-3 w-3" /> Delete
      </button>
    </>
  );
};

export default PostActions;
