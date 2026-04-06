import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

type Product = Parameters<typeof ProductCard>[0]["product"];

interface ProductGridProps {
  products: Product[];
  page: number;
  totalPages: number;
  total?: number;
  baseUrl?: string;
  searchParams?: Record<string, string>;
}

function buildPageUrl(
  page: number,
  baseUrl: string,
  searchParams: Record<string, string>
) {
  const params = new URLSearchParams(searchParams);
  if (page > 1) {
    params.set("page", String(page));
  } else {
    params.delete("page");
  }
  const qs = params.toString();
  return qs ? `${baseUrl}?${qs}` : baseUrl;
}

export function ProductGrid({
  products,
  page,
  totalPages,
  baseUrl = "/catalog",
  searchParams = {},
}: ProductGridProps) {
  const hasFilters = Object.keys(searchParams).length > 0;

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <svg
          className="size-12 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
          />
        </svg>
        <h3 className="mt-4 text-lg font-semibold">Товары не найдены</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasFilters
            ? "Попробуйте изменить параметры фильтрации или сбросить фильтры"
            : "В каталоге пока нет товаров"}
        </p>
        {hasFilters && (
          <Button
            variant="outline"
            className="mt-4"
            render={<Link href="/catalog" />}
          >
            Сбросить фильтры
          </Button>
        )}
      </div>
    );
  }

  // Remove page from searchParams for building pagination links
  const { page: _page, ...otherParams } = searchParams;

  return (
    <div>
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        role="list"
        aria-label="Список товаров"
      >
        {products.map((product: Product) => (
          <div key={product.slug} role="listitem">
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Пагинация" className="mt-8 flex items-center justify-center gap-3">
          {page > 1 ? (
            <Button
              variant="outline"
              render={<Link href={buildPageUrl(page - 1, baseUrl, otherParams)} />}
            >
              Назад
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Назад
            </Button>
          )}

          <span className="px-2 text-sm font-medium text-muted-foreground">
            {page} / {totalPages}
          </span>

          {page < totalPages ? (
            <Button
              variant="outline"
              render={<Link href={buildPageUrl(page + 1, baseUrl, otherParams)} />}
            >
              Вперёд
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Вперёд
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}
