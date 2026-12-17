"use client";
import { Check } from "lucide-react";
import { useActionState } from "react";

import { categories } from "@/constants";
import { Link } from "@/navigation";

import { Input } from "../../../components/input";

type Props = {
  initialPost: Record<string, any> | null; // update to post schema,
  action: any; // update to action callback
  isEdit: boolean;
};

type FormState = {
  error?: string;
  success?: string;
};

const initialState: FormState = {};

const PostEditorForm = ({ initialPost, action, isEdit }: Props) => {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const project = initialPost?.project;

  return (
    <div className="mt-4">
      {state?.success && (
        <div className="mt-8 flex items-center gap-3 rounded-md border border-primary/40 bg-primary/10 p-4 text-primary mb-8">
          <Check className="h-5 w-5" />
          {isEdit
            ? "Post updated!"
            : "Post created as a draft. Publish it from the posts list."}
        </div>
      )}

      <form action={formAction} className="grid gap-6 lg:grid-cols-2">
        {isEdit && initialPost?.id && (
          <input type="hidden" name="id" value={initialPost.id} />
        )}
        <div className="space-y-4">
          <h2 className="mono text-xs uppercase tracking-widest text-muted-foreground">
            English
          </h2>
          <Input
            label="Title"
            name="title"
            required
            defaultValue={initialPost?.title}
          />
          <Input label="Slug" name="slug" defaultValue={initialPost?.slug} />
          <Input
            label="Description"
            name="description"
            defaultValue={initialPost?.description}
          />
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
                Category
              </span>
              <select
                name="category"
                className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
                defaultValue={initialPost?.category?.key}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Date"
              type="date"
              name="createdAt"
              defaultValue={
                initialPost?.createdAt
                  ? initialPost.createdAt.toISOString().split("T")[0]
                  : ""
              }
            />
          </div>
          <Input
            label="Reading time"
            name="readingTime"
            defaultValue={initialPost?.readingTime}
          />
          <Input
            label="Tags (comma separated)"
            name="tags"
            defaultValue={initialPost?.tags
              ?.map((tag: { name: string }) => tag.name)
              .join(", ")}
          />
          <label className="block">
            <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
              Body
            </span>
            <textarea
              name="content"
              rows={14}
              className="w-full rounded-md border border-border bg-background p-3 text-sm font-mono outline-none focus:border-ring"
              defaultValue={initialPost?.content}
            />
          </label>
        </div>

        <div className="space-y-4">
          <h2 className="mono text-xs uppercase tracking-widest text-muted-foreground">
            Translation
          </h2>
          <Input
            label="Título"
            name="esTitle"
            defaultValue={initialPost?.esTitle}
          />
          <Input
            label="Descripción"
            name="esDesc"
            defaultValue={initialPost?.esDesc}
          />
          <label className="block">
            <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
              Cuerpo
            </span>
            <textarea
              name="esBody"
              rows={14}
              className="w-full rounded-md border border-border bg-background p-3 text-sm font-mono outline-none focus:border-ring"
              defaultValue={initialPost?.esBody}
            />
          </label>
        </div>

        <fieldset className="space-y-4 border-t border-border pt-6 lg:col-span-2">
          <legend className="mono text-xs uppercase tracking-widest text-muted-foreground">
            Series (optional)
          </legend>
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_120px]">
            <Input
              label="Series title"
              name="seriesTitle"
              defaultValue={initialPost?.series?.title}
            />
            <Input
              label="Título de la serie"
              name="seriesEsTitle"
              defaultValue={initialPost?.series?.esTitle ?? undefined}
            />
            <Input
              label="Part"
              type="number"
              name="seriesOrder"
              defaultValue={initialPost?.seriesOrder?.toString()}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-border pt-6 lg:col-span-2">
          <legend className="mono text-xs uppercase tracking-widest text-muted-foreground">
            Project (showcase posts)
          </legend>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="hasProject"
              defaultChecked={!!project}
              className="h-4 w-4"
            />
            This post describes a project
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
                Status
              </span>
              <select
                name="projectStatus"
                className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
                defaultValue={project?.status ?? "IN_PROGRESS"}
              >
                <option value="LIVE">Live</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
            <Input
              label="Role"
              name="projectRole"
              defaultValue={project?.role ?? undefined}
            />
            <Input
              label="Year"
              type="number"
              name="projectYear"
              defaultValue={project?.year?.toString()}
            />
          </div>
          <Input
            label="Stack (comma separated)"
            name="projectStack"
            defaultValue={project?.stack}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Demo URL"
              type="url"
              name="projectDemoUrl"
              defaultValue={project?.demoUrl ?? undefined}
            />
            <Input
              label="Repository URL"
              type="url"
              name="projectRepoUrl"
              defaultValue={project?.repoUrl ?? undefined}
            />
            <label className="block">
              <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
                Highlights (one per line)
              </span>
              <textarea
                name="projectHighlights"
                rows={4}
                className="w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
                defaultValue={project?.highlights}
              />
            </label>
            <label className="block">
              <span className="mono mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
                Destacados (uno por línea)
              </span>
              <textarea
                name="projectEsHighlights"
                rows={4}
                className="w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
                defaultValue={project?.esHighlights ?? undefined}
              />
            </label>
          </div>
        </fieldset>

        <div className="space-y-4 lg:col-span-2">
          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex h-11 items-center rounded-md bg-foreground px-6 text-sm font-medium text-background hover:opacity-90"
            >
              {isPending
                ? isEdit
                  ? "Updating..."
                  : "Creating..."
                : isEdit
                  ? "Update Post"
                  : "Create Post"}
            </button>
            <Link
              href="/admin/posts"
              className="inline-flex h-11 items-center rounded-md border border-border px-6 text-sm"
            >
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostEditorForm;
