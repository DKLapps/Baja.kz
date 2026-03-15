"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SlidersHorizontal } from "lucide-react";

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

function FilterContent({
  models,
  categories,
  productBrands,
}: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentModel = searchParams.get("model") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const currentSearch = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(currentSearch);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      // Reset to page 1 when changing filters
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim());
  };

  const clearAllFilters = () => {
    router.push("/catalog");
  };

  const hasFilters =
    currentModel || currentCategory || currentBrand || currentSearch;

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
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

      {/* Clear all */}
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

      {/* Model filter */}
      <FilterSection
        title="Модель"
        options={models.map((m: FilterOption) => ({
          slug: m.slug,
          label: m.displayName ?? m.name,
        }))}
        activeSlug={currentModel}
        onToggle={(slug) => toggleFilter("model", slug)}
      />

      {/* Category filter */}
      <FilterSection
        title="Категория"
        options={categories.map((c: FilterOption) => ({ slug: c.slug, label: c.name }))}
        activeSlug={currentCategory}
        onToggle={(slug) => toggleFilter("category", slug)}
      />

      {/* Product brand filter */}
      <FilterSection
        title="Бренд"
        options={productBrands.map((b: FilterOption) => ({ slug: b.slug, label: b.name }))}
        activeSlug={currentBrand}
        onToggle={(slug) => toggleFilter("brand", slug)}
      />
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

export function FilterSidebar(props: FilterSidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-base font-semibold">Фильтры</h2>
          <FilterContent {...props} />
        </div>
      </aside>

      {/* Mobile sheet trigger */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger
            render={
              <Button variant="outline" size="sm" className="mb-4 gap-2" />
            }
          >
            <SlidersHorizontal className="size-4" />
            Фильтры
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto p-0">
            <SheetHeader>
              <SheetTitle>Фильтры</SheetTitle>
            </SheetHeader>
            <div className="p-4">
              <FilterContent {...props} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
