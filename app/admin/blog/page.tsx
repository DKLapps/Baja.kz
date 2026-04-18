import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Pencil, Plus } from "lucide-react";
import { BlogDeleteButton } from "./blog-actions";

async function getPosts() {
  try {
    return await prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return null;
  }
}

export default async function AdminBlogPage() {
  const posts = await getPosts();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Блог</h1>
        <Link href="/admin/blog/new">
          <Button>
            <Plus className="size-4" />
            Новая статья
          </Button>
        </Link>
      </div>

      {!posts && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить статьи.
        </div>
      )}

      {posts && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Заголовок</th>
                <th className="px-4 py-3">Дата публикации</th>
                <th className="px-4 py-3">Опубликована</th>
                <th className="px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((post: typeof posts[number]) => (
                <tr key={post.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{post.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString("ru-RU")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {post.isPublished ? (
                      <span className="text-primary">Да</span>
                    ) : (
                      <span className="text-muted-foreground">Нет</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/blog/${post.id}/edit`}>
                        <Button variant="ghost" size="icon-sm">
                          <Pencil className="size-3.5" />
                        </Button>
                      </Link>
                      <BlogDeleteButton postId={post.id} />
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Статьи не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
