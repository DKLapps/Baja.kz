import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AdminFilterSelect } from "@/components/admin/admin-filter-select";
import { MobileSortBar } from "@/components/admin/mobile-sort-bar";
import { ModelsTable } from "./models-table";

type SearchParams = Promise<{
  sort?: string;
  order?: string;
  brand?: string;
  published?: string;
}>;

const SORTABLE_FIELDS = new Set(["displayName", "yearFrom"]);

async function getData(
  sort: string,
  order: "asc" | "desc",
  brandFilter: string,
  publishedFilter: string
) {
  try {
    const where: Prisma.ModelWhereInput = {};
    if (brandFilter) where.brandId = brandFilter;
    if (publishedFilter === "yes") where.isPublished = true;
    if (publishedFilter === "no") where.isPublished = false;

    const orderBy: Prisma.ModelOrderByWithRelationInput = SORTABLE_FIELDS.has(
      sort
    )
      ? { [sort]: order }
      : { name: "asc" };

    const [models, brands] = await Promise.all([
      prisma.model.findMany({
        where,
        select: {
          id: true,
          displayName: true,
          heroImage: true,
          yearFrom: true,
          yearTo: true,
          isPublished: true,
          brand: { select: { name: true } },
        },
        orderBy,
      }),
      prisma.brand.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return { models, brands };
  } catch {
    return null;
  }
}

export default async function AdminModelsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const sort = params.sort || "displayName";
  const order: "asc" | "desc" = params.order === "desc" ? "desc" : "asc";
  const brandFilter = params.brand || "";
  const publishedFilter = params.published || "";
  const data = await getData(sort, order, brandFilter, publishedFilter);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Модели</h1>
        <Link href="/admin/models/new" aria-label="Добавить модель">
          <Button>
            <Plus className="size-4" />
            <span className="hidden sm:inline">Добавить</span>
          </Button>
        </Link>
      </div>

      {data && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <AdminFilterSelect
            paramName="brand"
            value={brandFilter}
            placeholder="Все марки"
            options={data.brands.map((b) => ({ value: b.id, label: b.name }))}
          />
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
      )}

      <div className="mb-4">
        <MobileSortBar
          defaultField="displayName"
          defaultOrder="asc"
          fields={[
            { value: "displayName", label: "Название" },
            { value: "yearFrom", label: "Годы" },
          ]}
        />
      </div>

      {!data && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить модели.
        </div>
      )}

      {data && <ModelsTable models={data.models} />}
    </div>
  );
}
