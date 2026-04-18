import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { ProductActions } from "./product-actions";

type SearchParams = Promise<{ page?: string; q?: string }>;

async function getProducts(page: number, query: string) {
  try {
    const pageSize = 20;
    const where = query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { sku: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { name: true } },
          productBrand: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total, pageSize };
  } catch {
    return null;
  }
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || "1"));
  const query = params.q || "";
  const data = await getProducts(page, query);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Товары</h1>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="size-4" />
            Добавить товар
          </Button>
        </Link>
      </div>

      {/* Search */}
      <form className="mb-4" method="GET">
        <div className="flex gap-2">
          <input
            name="q"
            type="text"
            defaultValue={query}
            placeholder="Поиск по названию или артикулу..."
            className="flex h-9 w-full max-w-sm rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <Button type="submit" variant="outline">
            Поиск
          </Button>
        </div>
      </form>

      {!data && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить товары. Проверьте подключение к БД.
        </div>
      )}

      {data && (
        <>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Название</th>
                  <th className="px-4 py-3">Артикул</th>
                  <th className="px-4 py-3">Категория</th>
                  <th className="px-4 py-3">Бренд</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">Опубликован</th>
                  <th className="px-4 py-3">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.products.map((product: typeof data.products[number]) => (
                  <tr key={product.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{product.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {product.sku || "—"}
                    </td>
                    <td className="px-4 py-3">{product.category.name}</td>
                    <td className="px-4 py-3">
                      {product.productBrand?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          product.status === "in_stock"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {product.status === "in_stock"
                          ? "В наличии"
                          : product.status === "preorder"
                          ? "Предзаказ"
                          : "Нет в наличии"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {product.isPublished ? (
                        <span className="text-primary">Да</span>
                      ) : (
                        <span className="text-muted-foreground">Нет</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ProductActions productId={product.id} />
                    </td>
                  </tr>
                ))}
                {data.products.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Товары не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data.total > data.pageSize && (
            <div className="mt-4 flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/products?page=${page - 1}${query ? `&q=${query}` : ""}`}
                >
                  <Button variant="outline" size="sm">
                    Назад
                  </Button>
                </Link>
              )}
              <span className="text-sm text-muted-foreground">
                Страница {page} из {Math.ceil(data.total / data.pageSize)}
              </span>
              {page < Math.ceil(data.total / data.pageSize) && (
                <Link
                  href={`/admin/products?page=${page + 1}${query ? `&q=${query}` : ""}`}
                >
                  <Button variant="outline" size="sm">
                    Вперёд
                  </Button>
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
