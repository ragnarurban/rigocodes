import { Eye, Pencil } from "lucide-react";

import { getAdminPosts } from "@/lib/post-queries";
import { postHref } from "@/lib/post-utils";
import { Link } from "@/navigation";

import PostActions from "./post-actions";

const PostTable = async () => {
  const posts = await getAdminPosts();
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-left mono text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created At</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.id} className="border-t border-border">
              <td className="px-4 py-3">
                <div className="font-medium">{p.title}</div>
                <div className="mono text-xs text-muted-foreground">
                  {p.slug}
                </div>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {p.category.name}
              </td>
              <td className="px-4 py-3 mono text-xs">
                {p.published ? (
                  <>
                    <div className="text-primary">Published</div>
                    <div className="text-muted-foreground">
                      {p.publishedAt?.toLocaleDateString()}
                    </div>
                  </>
                ) : (
                  <span className="text-muted-foreground">Draft</span>
                )}
              </td>
              <td className="px-4 py-3 mono text-xs text-muted-foreground">
                {p.createdAt.toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <Link
                    href={p.published ? postHref(p) : `/preview/${p.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2 text-xs hover:border-accent"
                  >
                    <Eye className="h-3 w-3" />{" "}
                    {p.published ? "View" : "Preview"}
                  </Link>
                  <Link
                    href={`/admin/posts/edit?id=${p.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2 text-xs hover:border-accent"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </Link>
                  <PostActions
                    id={p.id}
                    title={p.title}
                    published={p.published}
                  />
                </div>
              </td>
            </tr>
          ))}
          {posts.length === 0 && (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-8 text-center text-muted-foreground"
              >
                No posts yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PostTable;
