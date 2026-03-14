import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BlogForm } from "../../blog-form";

type Params = Promise<{ id: string }>;

async function getPost(id: string) {
  try {
    return await prisma.blogPost.findUnique({ where: { id } });
  } catch {
    return null;
  }
}

export default async function EditBlogPostPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">
        Редактировать: {post.title}
      </h1>
      <BlogForm post={post} />
    </div>
  );
}
