import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AdminFilterSelect } from "@/components/admin/admin-filter-select";
import { MobileSortBar } from "@/components/admin/mobile-sort-bar";
import { loadMoreProducts } from "@/server/actions/admin/products";
import { ProductsTable } from "./products-table";

type SearchParams = Promise<{
  q?: string;
  sort?: string;
  order?: string;
  status?: string;
  published?: string;
}>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = params.q || "";
  const sort = params.sort || "createdAt";
  const order: "asc" | "desc" = params.order === "asc" ? "asc" : "desc";
  const statusFilter = params.status || "";
  const publishedFilter = params.published || "";

  const queryParams = {
    query,
    sort,
    order,
    status: statusFilter,
    published: publishedFilter,
  };

  let initial: Awaited<ReturnType<typeof loadMoreProducts>> | null = null;
  try {
    initial = await loadMoreProducts({ offset: 0, ...queryParams });
  } catch {
    initial = null;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Товары</h1>
        <Link href="/admin/products/new" aria-label="Добавить товар">
          <Button>
            <Plus className="size-4" />
            <span className="hidden sm:inline">Добавить товар</span>
          </Button>
        </Link>
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form method="GET" className="flex gap-2">
          <input
            name="q"
            type="text"
            defaultValue={query}
            placeholder="Поиск по названию или артикулу..."
            className="flex h-8 w-full max-w-sm rounded-lg border border-input bg-background px-2.5 py-1 text-sm transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus:outline-none"
          />
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          {publishedFilter && <input type="hidden" name="published" value={publishedFilter} />}
          {params.sort && <input type="hidden" name="sort" value={params.sort} />}
          {params.order && <input type="hidden" name="order" value={params.order} />}
          <Button type="submit">Поиск</Button>
        </form>
        <AdminFilterSelect
          paramName="status"
          value={statusFilter}
          placeholder="Все статусы"
          options={[
            { value: "in_stock", label: "В наличии" },
            { value: "preorder", label: "Предзаказ" },
            { value: "out_of_stock", label: "Нет в наличии" },
          ]}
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

      {/* Mobile sort */}
      <div className="mb-4">
        <MobileSortBar
          defaultField="createdAt"
          fields={[
            { value: "createdAt", label: "Дата добавления" },
            { value: "name", label: "Название" },
            { value: "sku", label: "Артикул" },
            { value: "status", label: "Статус" },
          ]}
        />
      </div>

      {!initial && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить товары. Проверьте подключение к БД.
        </div>
      )}

      {initial && (
        <ProductsTable
          initialProducts={initial.products}
          initialHasMore={initial.hasMore}
          queryParams={queryParams}
        />
      )}
    </div>
  );
}
