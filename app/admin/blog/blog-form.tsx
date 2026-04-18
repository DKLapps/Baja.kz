"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageThumbnail } from "@/components/admin/image-thumbnail";
import { createBlogPost, updateBlogPost } from "@/server/actions/admin/blog";

type BlogPostData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  contentMd: string;
  coverImage: string | null;
  author: string | null;
  publishedAt: Date | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function formatDateForInput(date: Date | null): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

export function BlogForm({ post }: { post?: BlogPostData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [contentMd, setContentMd] = useState(post?.contentMd || "");
  const [coverImage, setCoverImage] = useState(post?.coverImage || "");
  const [author, setAuthor] = useState(post?.author || "");
  const [publishedAt, setPublishedAt] = useState(
    formatDateForInput(post?.publishedAt || null)
  );
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    post?.seoDescription || ""
  );
  const [isPublished, setIsPublished] = useState(post?.isPublished ?? false);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!post) setSlug(slugify(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = {
      title,
      slug,
      excerpt,
      contentMd,
      coverImage,
      author,
      publishedAt,
      seoTitle,
      seoDescription,
      isPublished,
    };

    const result = post
      ? await updateBlogPost(post.id, formData)
      : await createBlogPost(formData);

    if (result && "error" in result && result.error) {
      setError(result.error);
      setLoading(false);
    } else if (post) {
      setLoading(false);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Основная информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Заголовок *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="excerpt">Краткое содержание</Label>
            <Textarea
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contentMd">Содержание (Markdown) *</Label>
            <Textarea
              id="contentMd"
              value={contentMd}
              onChange={(e) => setContentMd(e.target.value)}
              rows={12}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="coverImage">URL обложки</Label>
              <div className="flex items-center gap-2">
                <ImageThumbnail src={coverImage} alt="Обложка" />
                <Input
                  id="coverImage"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="author">Автор</Label>
              <Input
                id="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="publishedAt">Дата публикации</Label>
              <Input
                id="publishedAt"
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Опубликована
          </label>
        </CardContent>
      </Card>

      {/* SEO */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">SEO</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="seoTitle">SEO заголовок</Label>
            <Input
              id="seoTitle"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="seoDescription">SEO описание</Label>
            <Textarea
              id="seoDescription"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 flex items-center gap-2 sm:gap-3 border-t border-border bg-background/95 px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button type="submit" disabled={loading} className="flex-1 sm:flex-initial">
          {loading
            ? "Сохранение..."
            : post
            ? "Сохранить"
            : "Создать"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/blog")}
          className="flex-1 sm:flex-initial"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
