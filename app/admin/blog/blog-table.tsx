"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { BlogDeleteButton } from "./blog-actions";
import { SortableHeader } from "@/components/admin/sortable-header";
import { ImageThumbnail } from "@/components/admin/image-thumbnail";

type PostRow = {
  id: string;
  title: string;
  coverImage: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  isPublished: boolean;
};

const INTERACTIVE = "button, a, input, select, label";

export function BlogTable({ posts }: { posts: PostRow[] }) {
  const router = useRouter();

  function openEdit(e: React.MouseEvent<HTMLElement>, id: string) {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE)) return;
    router.push(`/admin/blog/${id}/edit`);
  }

  const fmt = (d: Date | null | undefined) =>
    d ? new Date(d).toLocaleDateString("ru-RU") : "—";

  return (
    <>
      {/* Mobile — cards */}
      <div className="md:hidden space-y-2">
        {posts.length === 0 && (
          <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Статьи не найдены
          </div>
        )}
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={(e) => openEdit(e, post.id)}
            className="flex gap-3 rounded-lg border bg-card p-3 cursor-pointer active:bg-muted/60 transition-colors"
          >
            <ImageThumbnail src={post.coverImage} alt={post.title} size="md" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium leading-snug line-clamp-2">
                  {post.title}
                </h3>
                <BlogDeleteButton postId={post.id} />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>{post.isPublished ? "Опубликована" : "Черновик"}</span>
                {post.publishedAt && <span>Публ: {fmt(post.publishedAt)}</span>}
                <span>Созд: {fmt(post.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop — table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 w-14"></th>
              <th className="px-4 py-3">
                <SortableHeader field="title" label="Заголовок" />
              </th>
              <th className="px-4 py-3">
                <SortableHeader field="publishedAt" label="Дата публикации" />
              </th>
              <th className="px-4 py-3 uppercase">Опубликована</th>
              <th className="px-4 py-3">
                <SortableHeader field="createdAt" label="Создана" />
              </th>
              <th className="px-4 py-3 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {posts.map((post) => (
              <tr
                key={post.id}
                onClick={(e) => openEdit(e, post.id)}
                className="cursor-pointer hover:bg-muted/40"
              >
                <td className="px-4 py-2">
                  <ImageThumbnail src={post.coverImage} alt={post.title} />
                </td>
                <td className="px-4 py-3 font-medium">{post.title}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {fmt(post.publishedAt)}
                </td>
                <td className="px-4 py-3">
                  {post.isPublished ? (
                    <span className="text-primary">Да</span>
                  ) : (
                    <span className="text-muted-foreground">Нет</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {fmt(post.createdAt)}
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
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Статьи не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
