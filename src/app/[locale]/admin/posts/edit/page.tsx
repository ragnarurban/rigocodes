import { notFound } from "next/navigation";

import { createPost, editPost } from "@/lib/post";
import { getPostForEdit } from "@/lib/post-queries";

import PostEditorForm from "./components/post-editor-form";

type Props = {
  searchParams: Promise<{ id?: string }>;
};

const Page = async ({ searchParams }: Props) => {
  const { id } = await searchParams;

  if (!id) {
    return (
      <PostEditorForm initialPost={null} action={createPost} isEdit={false} />
    );
  }

  const postId = Number(id);
  const post =
    Number.isInteger(postId) && postId > 0
      ? await getPostForEdit(postId)
      : null;
  if (!post) notFound();

  return <PostEditorForm initialPost={post} action={editPost} isEdit />;
};

export default Page;
