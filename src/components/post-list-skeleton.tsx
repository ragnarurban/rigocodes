import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder rows shaped like PostCard. */
const PostListSkeleton = ({ rows = 3 }: { rows?: number }) => {
  return (
    <div className="border-t border-border" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows never reorder
        <div key={i} className="space-y-3 border-b border-border py-6">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </div>
      ))}
    </div>
  );
};

export default PostListSkeleton;
