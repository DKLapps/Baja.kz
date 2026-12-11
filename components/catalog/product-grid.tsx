import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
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
  locale: Locale;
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
  locale,
}: ProductGridProps) {
  const t = getDictionary(locale).catalog;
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
        <h3 className="mt-4 text-lg font-semibold">{t.notFound}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasFilters
            ? t.notFoundHint
            : t.empty}
        </p>
        {hasFilters && (
          <Button
            variant="outline"
            className="mt-4"
            render={<Link href="/catalog" />}
          >
            {t.resetFilters}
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
        aria-label={t.productList}
      >
        {products.map((product: Product) => (
          <div key={product.slug} role="listitem">
            <ProductCard product={product} locale={locale} />
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label={t.pagination} className="mt-8 flex items-center justify-center gap-3">
          {page > 1 ? (
            <Button
              variant="outline"
              render={<Link href={buildPageUrl(page - 1, baseUrl, otherParams)} />}
            >
              {t.prev}
            </Button>
          ) : (
            <Button variant="outline" disabled>
              {t.prev}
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
              {t.next}
            </Button>
          ) : (
            <Button variant="outline" disabled>
              {t.next}
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}
