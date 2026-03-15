"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X, Search, Check } from "lucide-react";

type FilterOption = {
  slug: string;
  name: string;
  displayName?: string;
};

interface FilterSidebarProps {
  models: FilterOption[];
  categories: FilterOption[];
  productBrands: FilterOption[];
}

function useFilterLogic() {
  const router = useRouter();
  const searchParams = useSearchParams();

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
      router.push(qs ? `/catalog?${qs}` : "/catalog");
    },
    [router, searchParams]
  );

  const toggleFilter = useCallback(
    (key: string, slug: string) => {
      const current = searchParams.get(key);
      updateFilter(key, current === slug ? "" : slug);
    },
    [searchParams, updateFilter]
  );

  const clearAllFilters = () => {
    router.push("/catalog");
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
  };
}

function FilterChips({
  title,
  options,
  activeSlug,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string }[];
  activeSlug: string;
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((option: { slug: string; label: string }) => {
          const isActive = activeSlug === option.slug;
          return (
            <button
              key={option.slug}
              onClick={() => onToggle(option.slug)}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all active:scale-95 ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {isActive && <Check className="size-3.5" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FilterSection({
  title,
  options,
  activeSlug,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string }[];
  activeSlug: string;
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-1">
        {options.map((option: { slug: string; label: string }) => (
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
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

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
  } = useFilterLogic();

  const [searchInput, setSearchInput] = useState(currentSearch);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim());
    setOpen(false);
  };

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
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background">
          {/* Header */}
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

          {/* Scrollable filters */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
            <div className="space-y-6">
              {/* Search */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Поиск</h3>
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Название запчасти..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="h-11 pl-10 text-base"
                    />
                  </div>
                  <Button type="submit" size="sm" className="h-11 px-4">
                    Найти
                  </Button>
                </form>
              </div>

              <FilterChips
                title="Модель"
                options={models.map((m: FilterOption) => ({
                  slug: m.slug,
                  label: m.displayName ?? m.name,
                }))}
                activeSlug={currentModel}
                onToggle={(slug) => toggleFilter("model", slug)}
              />

              <FilterChips
                title="Категория"
                options={categories.map((c: FilterOption) => ({ slug: c.slug, label: c.name }))}
                activeSlug={currentCategory}
                onToggle={(slug) => toggleFilter("category", slug)}
              />

              <FilterChips
                title="Бренд"
                options={productBrands.map((b: FilterOption) => ({ slug: b.slug, label: b.name }))}
                activeSlug={currentBrand}
                onToggle={(slug) => toggleFilter("brand", slug)}
              />
            </div>
          </div>

          {/* Sticky bottom */}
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
  } = useFilterLogic();

  const [searchInput, setSearchInput] = useState(currentSearch);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-base font-semibold">Фильтры</h2>
          <div className="space-y-6">
            <div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateFilter("search", searchInput.trim());
                }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Поиск..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="h-9 text-sm"
                />
                <Button type="submit" size="sm" variant="outline">
                  Найти
                </Button>
              </form>
            </div>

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
              options={props.models.map((m: FilterOption) => ({
                slug: m.slug,
                label: m.displayName ?? m.name,
              }))}
              activeSlug={currentModel}
              onToggle={(slug) => toggleFilter("model", slug)}
            />

            <FilterSection
              title="Категория"
              options={props.categories.map((c: FilterOption) => ({ slug: c.slug, label: c.name }))}
              activeSlug={currentCategory}
              onToggle={(slug) => toggleFilter("category", slug)}
            />

            <FilterSection
              title="Бренд"
              options={props.productBrands.map((b: FilterOption) => ({ slug: b.slug, label: b.name }))}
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
