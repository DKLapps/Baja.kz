import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AdminFilterSelect } from "@/components/admin/admin-filter-select";
import { MobileSortBar } from "@/components/admin/mobile-sort-bar";
import { BlogTable } from "./blog-table";

type SearchParams = Promise<{
  sort?: string;
  order?: string;
  published?: string;
}>;

const SORTABLE_FIELDS = new Set(["title", "publishedAt", "createdAt"]);

async function getPosts(
  sort: string,
  order: "asc" | "desc",
  publishedFilter: string
) {
  try {
    const where: Prisma.BlogPostWhereInput = {};
    if (publishedFilter === "yes") where.isPublished = true;
    if (publishedFilter === "no") where.isPublished = false;

    const orderBy: Prisma.BlogPostOrderByWithRelationInput = SORTABLE_FIELDS.has(
      sort
    )
      ? { [sort]: order }
      : { createdAt: "desc" };

    return await prisma.blogPost.findMany({
      where,
      select: {
        id: true,
        title: true,
        coverImage: true,
        publishedAt: true,
        createdAt: true,
        isPublished: true,
      },
      orderBy,
    });
  } catch {
    return null;
  }
}

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const sort = params.sort || "createdAt";
  const order: "asc" | "desc" = params.order === "asc" ? "asc" : "desc";
  const publishedFilter = params.published || "";
  const posts = await getPosts(sort, order, publishedFilter);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Блог</h1>
        <Link href="/admin/blog/new">
          <Button>
            <Plus className="size-4" />
            <span className="hidden sm:inline">Новая статья</span>
          </Button>
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <AdminFilterSelect
          paramName="published"
          value={publishedFilter}
          placeholder="Публикация"
          options={[
            { value: "yes", label: "Опубликовано" },
            { value: "no", label: "Черновик" },
          ]}
        />
      </div>

      <div className="mb-4">
        <MobileSortBar
          defaultField="createdAt"
          fields={[
            { value: "createdAt", label: "Дата создания" },
            { value: "publishedAt", label: "Дата публикации" },
            { value: "title", label: "Заголовок" },
          ]}
        />
      </div>

      {!posts && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить статьи.
        </div>
      )}

      {posts && <BlogTable posts={posts} />}
    </div>
  );
}
