"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductActions } from "./product-actions";
import { SortableHeader } from "@/components/admin/sortable-header";
import { ImageThumbnail } from "@/components/admin/image-thumbnail";
import {
  loadMoreProducts,
  type AdminProductRow,
} from "@/server/actions/admin/products";

type QueryParams = {
  query: string;
  sort: string;
  order: "asc" | "desc";
  status: string;
  published: string;
};

const PAGE_SIZE = 20;

const INTERACTIVE = "button, a, input, select, label, [role='dialog']";

function statusLabel(s: string) {
  return s === "in_stock"
    ? "В наличии"
    : s === "preorder"
    ? "Предзаказ"
    : "Нет в наличии";
}

export function ProductsTable({
  initialProducts,
  initialHasMore,
  queryParams,
}: {
  initialProducts: AdminProductRow[];
  initialHasMore: boolean;
  queryParams: QueryParams;
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const desktopSentinelRef = useRef<HTMLTableRowElement | null>(null);
  const mobileSentinelRef = useRef<HTMLDivElement | null>(null);

  function openEdit(e: React.MouseEvent<HTMLElement>, id: string) {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE)) return;
    router.push(`/admin/products/${id}/edit`);
  }

  // Reset to the server's first page when it sends new data (filters, sort,
  // router.refresh) — adjust state during render, not in an effect
  const [prevInitial, setPrevInitial] = useState({ initialProducts, initialHasMore });
  if (
    prevInitial.initialProducts !== initialProducts ||
    prevInitial.initialHasMore !== initialHasMore
  ) {
    setPrevInitial({ initialProducts, initialHasMore });
    setProducts(initialProducts);
    setHasMore(initialHasMore);
    setError(null);
  }

  const loadMore = useCallback(() => {
    if (!hasMore || isPending) return;
    startTransition(async () => {
      try {
        const result = await loadMoreProducts({
          offset: products.length,
          ...queryParams,
        });
        setProducts((prev) => [...prev, ...result.products]);
        setHasMore(result.hasMore);
        setError(null);
      } catch {
        setError("Не удалось загрузить следующую порцию. Попробуйте ещё раз.");
      }
    });
  }, [hasMore, isPending, products.length, queryParams]);

  // Gate observer behind first user interaction to avoid auto-loading page 2
  // on short mobile viewports when sentinel starts within rootMargin.
  const [userInteracted, setUserInteracted] = useState(false);
  useEffect(() => {
    if (userInteracted) return;
    function onInteract() {
      setUserInteracted(true);
    }
    window.addEventListener("scroll", onInteract, { once: true, passive: true });
    window.addEventListener("wheel", onInteract, { once: true, passive: true });
    window.addEventListener("touchmove", onInteract, {
      once: true,
      passive: true,
    });
    return () => {
      window.removeEventListener("scroll", onInteract);
      window.removeEventListener("wheel", onInteract);
      window.removeEventListener("touchmove", onInteract);
    };
  }, [userInteracted]);

  useEffect(() => {
    if (!userInteracted) return;
    const el = desktopSentinelRef.current ?? mobileSentinelRef.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadMore, userInteracted]);

  return (
    <>
      {/* Mobile — cards */}
      <div className="md:hidden space-y-2">
        {products.length === 0 && (
          <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Товары не найдены
          </div>
        )}
        {products.map((product) => (
          <div
            key={product.id}
            onClick={(e) => openEdit(e, product.id)}
            className="flex gap-3 rounded-lg border bg-card p-3 cursor-pointer active:bg-muted/60 transition-colors"
          >
            <ImageThumbnail
              images={product.images}
              alt={product.name}
              size="md"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium leading-snug line-clamp-2">
                  {product.name}
                </h3>
                <ProductActions productId={product.id} />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {product.sku && (
                  <span className="font-mono">{product.sku}</span>
                )}
                <span>{product.category.name}</span>
                {product.productBrand?.name && (
                  <span>{product.productBrand.name}</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    product.status === "in_stock" ? "default" : "secondary"
                  }
                  className="text-[11px]"
                >
                  {statusLabel(product.status)}
                </Badge>
                {!product.isPublished && (
                  <span className="text-[11px] text-muted-foreground">
                    Черновик
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {hasMore && (
          <div
            ref={mobileSentinelRef}
            aria-hidden
            className="py-3 text-center text-xs text-muted-foreground"
          >
            {isPending ? "Загрузка…" : " "}
          </div>
        )}
      </div>

      {/* Desktop — table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 w-14"></th>
              <th className="px-4 py-3">
                <SortableHeader field="name" label="Название" />
              </th>
              <th className="px-4 py-3">
                <SortableHeader field="sku" label="Артикул" />
              </th>
              <th className="px-4 py-3 uppercase">Категория</th>
              <th className="px-4 py-3 uppercase">Бренд</th>
              <th className="px-4 py-3">
                <SortableHeader field="status" label="Статус" />
              </th>
              <th className="px-4 py-3 uppercase">Опубликован</th>
              <th className="px-4 py-3">
                <SortableHeader field="createdAt" label="Добавлен" />
              </th>
              <th className="px-4 py-3 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => (
              <tr
                key={product.id}
                onClick={(e) => openEdit(e, product.id)}
                className="cursor-pointer hover:bg-muted/40"
              >
                <td className="px-4 py-2">
                  <ImageThumbnail
                    images={product.images}
                    alt={product.name}
                  />
                </td>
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
                      product.status === "in_stock" ? "default" : "secondary"
                    }
                  >
                    {statusLabel(product.status)}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  {product.isPublished ? (
                    <span className="text-primary">Да</span>
                  ) : (
                    <span className="text-muted-foreground">Нет</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(product.createdAt).toLocaleDateString("ru-RU")}
                </td>
                <td className="px-4 py-3">
                  <ProductActions productId={product.id} />
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Товары не найдены
                </td>
              </tr>
            )}
            {hasMore && (
              <tr ref={desktopSentinelRef} aria-hidden>
                <td
                  colSpan={9}
                  className="px-4 py-4 text-center text-muted-foreground"
                >
                  {isPending ? "Загрузка…" : " "}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {error && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {hasMore && (
        <div className="mt-4 flex justify-center">
          <Button
            type="button"
            variant="outline"
            onClick={loadMore}
            disabled={isPending}
            className="w-full sm:w-auto"
          >
            {isPending ? "Загрузка…" : `Загрузить ещё ${PAGE_SIZE}`}
          </Button>
        </div>
      )}

      {!hasMore && products.length > 0 && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Показано {products.length} — всё
        </p>
      )}
    </>
  );
}
