"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect, useTransition, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X, Search, Check, Loader2 } from "lucide-react";

type FilterOption = {
  slug: string;
  name: string;
  displayName?: string;
  _count?: { products?: number; compatibilities?: number };
};

interface FilterSidebarProps {
  models: FilterOption[];
  categories: FilterOption[];
  productBrands: FilterOption[];
}

function useFilterLogic() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentModel = searchParams.get("model") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const currentSearch = searchParams.get("search") ?? "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `/catalog?${qs}` : "/catalog");
      });
    },
    [router, searchParams, startTransition]
  );

  const toggleFilter = useCallback(
    (key: string, slug: string) => {
      const current = searchParams.get(key);
      updateFilter(key, current === slug ? "" : slug);
    },
    [searchParams, updateFilter]
  );

  const clearAllFilters = () => {
    startTransition(() => {
      router.push("/catalog");
    });
  };

  const hasFilters =
    currentModel || currentCategory || currentBrand || currentSearch;

  const activeCount = [currentModel, currentCategory, currentBrand, currentSearch].filter(Boolean).length;

  return {
    currentModel,
    currentCategory,
    currentBrand,
    currentSearch,
    updateFilter,
    toggleFilter,
    clearAllFilters,
    hasFilters,
    activeCount,
    isPending,
  };
}

// ─── Debounced search hook ──────────────────────────────────────────────────

function useDebouncedSearch(
  currentSearch: string,
  updateFilter: (key: string, value: string) => void,
  delay = 400
) {
  const [searchInput, setSearchInput] = useState(currentSearch);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  const handleChange = (value: string) => {
    setSearchInput(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      updateFilter("search", value.trim());
    }, delay);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    updateFilter("search", searchInput.trim());
  };

  return { searchInput, handleChange, handleSubmit };
}

// ─── Filter chips (mobile) ──────────────────────────────────────────────────

function FilterChips({
  title,
  options,
  activeSlug,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string; count?: number }[];
  activeSlug: string;
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = activeSlug === option.slug;
          return (
            <button
              key={option.slug}
              onClick={() => onToggle(option.slug)}
              aria-pressed={isActive}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all active:scale-95 ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {isActive && <Check className="size-3.5" />}
              {option.label}
              {option.count !== undefined && option.count > 0 && (
                <span className={`text-xs ${isActive ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  {option.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Filter section (desktop sidebar) ───────────────────────────────────────

function FilterSection({
  title,
  options,
  activeSlug,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string; count?: number }[];
  activeSlug: string;
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-1">
        {options.map((option) => (
          <label
            key={option.slug}
            className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
          >
            <input
              type="checkbox"
              checked={activeSlug === option.slug}
              onChange={() => onToggle(option.slug)}
              className="size-4 rounded border-border"
            />
            <span className="flex-1">{option.label}</span>
            {option.count !== undefined && option.count > 0 && (
              <span className="text-xs text-muted-foreground">{option.count}</span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

// ─── Mobile fullscreen filters ──────────────────────────────────────────────

function MobileFilters({
  models,
  categories,
  productBrands,
}: FilterSidebarProps) {
  const [open, setOpen] = useState(false);
  const {
    currentModel,
    currentCategory,
    currentBrand,
    currentSearch,
    updateFilter,
    toggleFilter,
    clearAllFilters,
    hasFilters,
    activeCount,
    isPending,
  } = useFilterLogic();

  const { searchInput, handleChange, handleSubmit } = useDebouncedSearch(
    currentSearch,
    updateFilter
  );

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen(true)}
        className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted active:bg-muted"
      >
        <SlidersHorizontal className="size-4" />
        Фильтры
        {activeCount > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {activeCount}
          </span>
        )}
        {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background">
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <h2 className="text-lg font-bold">Фильтры</h2>
            <button
              onClick={() => setOpen(false)}
              aria-label="Закрыть фильтры"
              className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-muted"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Поиск</h3>
                <form onSubmit={handleSubmit} className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Название запчасти..."
                    value={searchInput}
                    onChange={(e) => handleChange(e.target.value)}
                    className="h-11 pl-10 text-base"
                  />
                </form>
              </div>

              <FilterChips
                title="Модель"
                options={models.map((m) => ({
                  slug: m.slug,
                  label: m.displayName ?? m.name,
                  count: m._count?.compatibilities,
                }))}
                activeSlug={currentModel}
                onToggle={(slug) => toggleFilter("model", slug)}
              />

              <FilterChips
                title="Категория"
                options={categories.map((c) => ({
                  slug: c.slug,
                  label: c.name,
                  count: c._count?.products,
                }))}
                activeSlug={currentCategory}
                onToggle={(slug) => toggleFilter("category", slug)}
              />

              <FilterChips
                title="Бренд"
                options={productBrands.map((b) => ({
                  slug: b.slug,
                  label: b.name,
                  count: b._count?.products,
                }))}
                activeSlug={currentBrand}
                onToggle={(slug) => toggleFilter("brand", slug)}
              />
            </div>
          </div>

          <div className="flex gap-3 border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {hasFilters && (
              <Button
                variant="outline"
                className="h-12 flex-1 rounded-xl text-base"
                onClick={() => {
                  clearAllFilters();
                  setOpen(false);
                }}
              >
                Сбросить
              </Button>
            )}
            <Button
              className="h-12 flex-1 rounded-xl text-base"
              onClick={() => setOpen(false)}
            >
              Показать результаты
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main export ────────────────────────────────────────────────────────────

export function FilterSidebar(props: FilterSidebarProps) {
  const {
    currentModel,
    currentCategory,
    currentBrand,
    currentSearch,
    updateFilter,
    toggleFilter,
    clearAllFilters,
    hasFilters,
    isPending,
  } = useFilterLogic();

  const { searchInput, handleChange, handleSubmit } = useDebouncedSearch(
    currentSearch,
    updateFilter
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Фильтры</h2>
            {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </div>

          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="relative">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Поиск..."
                value={searchInput}
                onChange={(e) => handleChange(e.target.value)}
                className="h-9 pl-8 text-sm"
              />
            </form>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-muted-foreground"
                onClick={clearAllFilters}
              >
                Сбросить все фильтры
              </Button>
            )}

            <FilterSection
              title="Модель"
              options={props.models.map((m) => ({
                slug: m.slug,
                label: m.displayName ?? m.name,
                count: m._count?.compatibilities,
              }))}
              activeSlug={currentModel}
              onToggle={(slug) => toggleFilter("model", slug)}
            />

            <FilterSection
              title="Категория"
              options={props.categories.map((c) => ({
                slug: c.slug,
                label: c.name,
                count: c._count?.products,
              }))}
              activeSlug={currentCategory}
              onToggle={(slug) => toggleFilter("category", slug)}
            />

            <FilterSection
              title="Бренд"
              options={props.productBrands.map((b) => ({
                slug: b.slug,
                label: b.name,
                count: b._count?.products,
              }))}
              activeSlug={currentBrand}
              onToggle={(slug) => toggleFilter("brand", slug)}
            />
          </div>
        </div>
      </aside>

      {/* Mobile fullscreen filters */}
      <MobileFilters {...props} />
    </>
  );
}
