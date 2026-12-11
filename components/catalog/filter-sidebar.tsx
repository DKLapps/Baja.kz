"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect, useTransition, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X, Search, Check, Loader2 } from "lucide-react";
import type { AvailableFilters } from "@/server/queries/products";
import { useI18n } from "@/components/i18n/locale-provider";

type FilterOption = {
  slug: string;
  name: string;
  displayName?: string;
};

interface FilterSidebarProps {
  models: FilterOption[];
  categories: FilterOption[];
  subcategories: FilterOption[];
  productBrands: FilterOption[];
  availableFilters: AvailableFilters;
}

// ─── Parse/serialize comma-separated URL params ─────────────────────────────

function parseSlugs(param: string | null): string[] {
  if (!param) return [];
  return param.split(",").map((s) => s.trim()).filter(Boolean);
}

function serializeSlugs(slugs: string[]): string {
  return slugs.join(",");
}

// ─── Filter logic hook ──────────────────────────────────────────────────────

function useFilterLogic() {
  const router = useRouter();
  const { href } = useI18n();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentModels = parseSlugs(searchParams.get("model"));
  const currentCategories = parseSlugs(searchParams.get("category"));
  const currentSubcategories = parseSlugs(searchParams.get("subcategory"));
  const currentBrands = parseSlugs(searchParams.get("brand"));
  const currentSearch = searchParams.get("search") ?? "";

  const updateParam = useCallback(
    (key: string, values: string[]) => {
      const params = new URLSearchParams(searchParams.toString());
      if (values.length > 0) {
        params.set(key, serializeSlugs(values));
      } else {
        params.delete(key);
      }
      params.delete("page");
      const qs = params.toString();
      startTransition(() => {
        router.push(href(qs ? `/catalog?${qs}` : "/catalog"));
      });
    },
    [router, searchParams, startTransition, href]
  );

  const updateSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("search", value);
      } else {
        params.delete("search");
      }
      params.delete("page");
      const qs = params.toString();
      startTransition(() => {
        router.push(href(qs ? `/catalog?${qs}` : "/catalog"));
      });
    },
    [router, searchParams, startTransition, href]
  );

  /** Toggle a slug in a multi-select set */
  const toggleSlug = useCallback(
    (key: string, current: string[], slug: string) => {
      const next = current.includes(slug)
        ? current.filter((s) => s !== slug)
        : [...current, slug];
      updateParam(key, next);
    },
    [updateParam]
  );

  const clearAllFilters = useCallback(() => {
    startTransition(() => {
      router.push(href("/catalog"));
    });
  }, [router, startTransition, href]);

  const hasFilters =
    currentModels.length > 0 ||
    currentCategories.length > 0 ||
    currentSubcategories.length > 0 ||
    currentBrands.length > 0 ||
    !!currentSearch;

  const activeCount =
    currentModels.length +
    currentCategories.length +
    currentSubcategories.length +
    currentBrands.length +
    (currentSearch ? 1 : 0);

  return {
    currentModels,
    currentCategories,
    currentSubcategories,
    currentBrands,
    currentSearch,
    updateSearch,
    toggleSlug,
    clearAllFilters,
    hasFilters,
    activeCount,
    isPending,
  };
}

// ─── Debounced search ───────────────────────────────────────────────────────

function useDebouncedSearch(
  currentSearch: string,
  updateSearch: (value: string) => void,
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
      updateSearch(value.trim());
    }, delay);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    updateSearch(searchInput.trim());
  };

  return { searchInput, handleChange, handleSubmit };
}

// ─── Filter chips (mobile) ──────────────────────────────────────────────────

function FilterChips({
  title,
  options,
  activeSlugs,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string; count: number }[];
  activeSlugs: string[];
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = activeSlugs.includes(option.slug);
          const isDisabled = option.count === 0 && !isActive;
          return (
            <button
              key={option.slug}
              onClick={() => !isDisabled && onToggle(option.slug)}
              disabled={isDisabled}
              aria-pressed={isActive}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all ${
                isDisabled
                  ? "cursor-not-allowed border-border/50 bg-background/50 text-muted-foreground/40"
                  : isActive
                    ? "border-primary bg-primary text-primary-foreground active:scale-95"
                    : "border-border bg-background text-foreground hover:bg-muted active:scale-95"
              }`}
            >
              {isActive && <Check className="size-3.5" />}
              {option.label}
              {option.count > 0 && (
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
  activeSlugs,
  onToggle,
}: {
  title: string;
  options: { slug: string; label: string; count: number }[];
  activeSlugs: string[];
  onToggle: (slug: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-1">
        {options.map((option) => {
          const isActive = activeSlugs.includes(option.slug);
          const isDisabled = option.count === 0 && !isActive;
          return (
            <label
              key={option.slug}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                isDisabled
                  ? "cursor-not-allowed text-muted-foreground/40"
                  : "cursor-pointer hover:bg-muted"
              }`}
            >
              <input
                type="checkbox"
                checked={isActive}
                disabled={isDisabled}
                onChange={() => !isDisabled && onToggle(option.slug)}
                className="size-4 rounded border-border disabled:opacity-30"
              />
              <span className="flex-1">{option.label}</span>
              <span className={`text-xs ${isDisabled ? "text-muted-foreground/30" : "text-muted-foreground"}`}>
                {option.count}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

// ─── Build options with counts from availableFilters ────────────────────────

function buildOptions(
  items: FilterOption[],
  counts: { slug: string; count: number }[],
  labelKey: "name" | "displayName" = "name"
): { slug: string; label: string; count: number }[] {
  const countMap = new Map(counts.map((c) => [c.slug, c.count]));
  return items.map((item) => ({
    slug: item.slug,
    label: (labelKey === "displayName" ? item.displayName : null) ?? item.name,
    count: countMap.get(item.slug) ?? 0,
  }));
}

// ─── Mobile fullscreen filters ──────────────────────────────────────────────

function MobileFilters({
  models,
  categories,
  subcategories,
  productBrands,
  availableFilters,
}: FilterSidebarProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const {
    currentModels,
    currentCategories,
    currentSubcategories,
    currentBrands,
    currentSearch,
    updateSearch,
    toggleSlug,
    clearAllFilters,
    hasFilters,
    activeCount,
    isPending,
  } = useFilterLogic();

  const { searchInput, handleChange, handleSubmit } = useDebouncedSearch(
    currentSearch,
    updateSearch
  );

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const modelOptions = buildOptions(models, availableFilters.models, "displayName");
  const categoryOptions = buildOptions(categories, availableFilters.categories);
  const subcategoryOptions = buildOptions(subcategories, availableFilters.subcategories);
  const brandOptions = buildOptions(productBrands, availableFilters.brands);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen(true)}
        className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted active:bg-muted"
      >
        <SlidersHorizontal className="size-4" />
        {t.catalog.filters}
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
            <h2 className="text-lg font-bold">{t.catalog.filters}</h2>
            <button
              onClick={() => setOpen(false)}
              aria-label={t.catalog.closeFilters}
              className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-muted"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-sm font-semibold text-muted-foreground">{t.catalog.search}</h3>
                <form onSubmit={handleSubmit} className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t.catalog.searchPlaceholderMobile}
                    value={searchInput}
                    onChange={(e) => handleChange(e.target.value)}
                    className="h-11 pl-10 text-base"
                  />
                </form>
              </div>

              <FilterChips
                title={t.catalog.model}
                options={modelOptions}
                activeSlugs={currentModels}
                onToggle={(slug) => toggleSlug("model", currentModels, slug)}
              />
              <FilterChips
                title={t.catalog.category}
                options={categoryOptions}
                activeSlugs={currentCategories}
                onToggle={(slug) => toggleSlug("category", currentCategories, slug)}
              />
              {subcategoryOptions.length > 0 && (
                <FilterChips
                  title={t.catalog.subcategory}
                  options={subcategoryOptions}
                  activeSlugs={currentSubcategories}
                  onToggle={(slug) => toggleSlug("subcategory", currentSubcategories, slug)}
                />
              )}
              <FilterChips
                title={t.catalog.brand}
                options={brandOptions}
                activeSlugs={currentBrands}
                onToggle={(slug) => toggleSlug("brand", currentBrands, slug)}
              />
            </div>
          </div>

          <div className="flex gap-3 border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {hasFilters && (
              <Button
                variant="outline"
                className="h-12 flex-1 rounded-xl text-base"
                onClick={() => { clearAllFilters(); setOpen(false); }}
              >
                {t.catalog.reset}
              </Button>
            )}
            <Button
              className="h-12 flex-1 rounded-xl text-base"
              onClick={() => setOpen(false)}
            >
              {t.catalog.showResults}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main export ────────────────────────────────────────────────────────────

export function FilterSidebar(props: FilterSidebarProps) {
  const { t } = useI18n();
  const {
    currentModels,
    currentCategories,
    currentSubcategories,
    currentBrands,
    currentSearch,
    updateSearch,
    toggleSlug,
    clearAllFilters,
    hasFilters,
    isPending,
  } = useFilterLogic();

  const { searchInput, handleChange, handleSubmit } = useDebouncedSearch(
    currentSearch,
    updateSearch
  );

  const modelOptions = buildOptions(props.models, props.availableFilters.models, "displayName");
  const categoryOptions = buildOptions(props.categories, props.availableFilters.categories);
  const subcategoryOptions = buildOptions(props.subcategories, props.availableFilters.subcategories);
  const brandOptions = buildOptions(props.productBrands, props.availableFilters.brands);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">{t.catalog.filters}</h2>
            {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </div>

          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="relative">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t.catalog.searchPlaceholder}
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
                {t.catalog.resetAllFilters}
              </Button>
            )}

            <FilterSection
              title={t.catalog.model}
              options={modelOptions}
              activeSlugs={currentModels}
              onToggle={(slug) => toggleSlug("model", currentModels, slug)}
            />
            <FilterSection
              title={t.catalog.category}
              options={categoryOptions}
              activeSlugs={currentCategories}
              onToggle={(slug) => toggleSlug("category", currentCategories, slug)}
            />
            {subcategoryOptions.length > 0 && (
              <FilterSection
                title={t.catalog.subcategory}
                options={subcategoryOptions}
                activeSlugs={currentSubcategories}
                onToggle={(slug) => toggleSlug("subcategory", currentSubcategories, slug)}
              />
            )}
            <FilterSection
              title={t.catalog.brand}
              options={brandOptions}
              activeSlugs={currentBrands}
              onToggle={(slug) => toggleSlug("brand", currentBrands, slug)}
            />
          </div>
        </div>
      </aside>

      {/* Mobile fullscreen filters */}
      <MobileFilters {...props} />
    </>
  );
}
