"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/locale-provider";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";

type Product = Parameters<typeof ProductCard>[0]["product"];

interface ProductGridInfiniteProps {
  initialProducts: Product[];
  /** Server-rendered page (?page=N) — infinite scroll continues from here. */
  initialPage?: number;
  total: number;
  totalPages: number;
}

/** Same query string with another page number (page 1 drops the param). */
function pageHref(searchParams: URLSearchParams, page: number): string {
  const params = new URLSearchParams(searchParams.toString());
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const qs = params.toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}

export function ProductGridInfinite({
  initialProducts,
  initialPage = 1,
  totalPages,
}: ProductGridInfiniteProps) {
  const { t, locale, href } = useI18n();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialPage < totalPages);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset when the server sends a fresh page (filters changed)
  useEffect(() => {
    setProducts(initialProducts);
    setPage(initialPage);
    setHasMore(initialPage < totalPages);
  }, [initialProducts, initialPage, totalPages]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const next = page + 1;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      setProducts((prev) => [...prev, ...data.products]);
      setPage(next);
      setHasMore(next < data.totalPages);
    } catch {
      // Stop trying on error; user can retry by scrolling again later
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, searchParams]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  if (products.length === 0) {
    const hasFilters = searchParams.toString().length > 0;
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
        <h3 className="mt-4 text-lg font-semibold">{t.catalog.notFound}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasFilters ? t.catalog.notFoundHint : t.catalog.empty}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="sr-only">{t.catalog.productList}</h2>
      {initialPage > 1 && (
        <Link
          href={pageHref(searchParams, initialPage - 1)}
          className="mb-4 inline-block text-sm text-muted-foreground hover:text-foreground"
        >
          ← {t.catalog.prevPage}
        </Link>
      )}
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        role="list"
        aria-label={t.catalog.productList}
      >
        {products.map((product, i) => (
          <div key={`${product.slug}-${i}`} role="listitem">
            <ProductCard product={product} priority={i < 2} locale={locale} />
          </div>
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-10">
          {loading ? (
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          ) : (
            // A real link to the next page keeps every product crawlable;
            // with JS it appends the next page in place instead.
            <a
              href={href(pageHref(searchParams, page + 1))}
              onClick={(e) => {
                e.preventDefault();
                loadMore();
              }}
              className="rounded-xl border border-border bg-card px-6 py-2.5 text-sm font-semibold transition-colors hover:border-accent hover:bg-muted"
            >
              {t.catalog.showMore}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
