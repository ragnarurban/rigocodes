import PostCard from "./post-card";

import type { ReactNode } from "react";
import type { PostCardData } from "@/lib/post-queries";

type Props = {
  posts: PostCardData[];
  /** Render the first post larger. */
  featureFirst?: boolean;
  /** Shown instead of the list when there are no posts. */
  empty: ReactNode;
};

const PostList = ({ posts, featureFirst = false, empty }: Props) => {
  if (posts.length === 0) return <>{empty}</>;

  return (
    <div className="border-t border-border">
      {posts.map((post, i) => (
        <PostCard
          key={post.id}
          post={post}
          featured={featureFirst && i === 0}
        />
      ))}
    </div>
  );
};

export default PostList;
