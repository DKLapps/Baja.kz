import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AdminFilterSelect } from "@/components/admin/admin-filter-select";
import { MobileSortBar } from "@/components/admin/mobile-sort-bar";
import { CategoriesTable } from "./categories-table";

type SearchParams = Promise<{
  sort?: string;
  order?: string;
  published?: string;
}>;

const SORTABLE_FIELDS = new Set(["name", "slug"]);

async function getCategories(
  sort: string,
  order: "asc" | "desc",
  publishedFilter: string
) {
  try {
    const where: Prisma.CategoryWhereInput = {};
    if (publishedFilter === "yes") where.isPublished = true;
    if (publishedFilter === "no") where.isPublished = false;

    const orderBy: Prisma.CategoryOrderByWithRelationInput = SORTABLE_FIELDS.has(
      sort
    )
      ? { [sort]: order }
      : { name: "asc" };

    return await prisma.category.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        isPublished: true,
        subcategories: {
          select: { id: true, name: true, slug: true, isPublished: true },
          orderBy: { name: "asc" },
        },
      },
      orderBy,
    });
  } catch {
    return null;
  }
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const sort = params.sort || "name";
  const order: "asc" | "desc" = params.order === "desc" ? "desc" : "asc";
  const publishedFilter = params.published || "";
  const categories = await getCategories(sort, order, publishedFilter);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Категории</h1>
        <Link href="/admin/categories/new" aria-label="Добавить категорию">
          <Button>
            <Plus className="size-4" />
            <span className="hidden sm:inline">Добавить</span>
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
          defaultField="name"
          defaultOrder="asc"
          fields={[
            { value: "name", label: "Название" },
            { value: "slug", label: "Slug" },
          ]}
        />
      </div>

      {!categories && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить категории.
        </div>
      )}

      {categories && <CategoriesTable categories={categories} />}
    </div>
  );
}
