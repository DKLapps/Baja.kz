import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/constants";
import { getProducts, getAvailableFilters } from "@/server/queries/products";
import { getCachedModels } from "@/server/queries/models";
import { getCachedCategories } from "@/server/queries/categories";
import { getCachedProductBrands } from "@/server/queries/brands";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ProductGridInfinite } from "@/components/catalog/product-grid-infinite";
import { ActiveFilterChips, type ActiveFilter } from "@/components/catalog/active-filter-chips";

export const revalidate = 60;

type CatalogPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = searchParams[key];
  return typeof val === "string" ? val : "";
}

/** Parse comma-separated param into array of slugs */
function parseSlugs(param: string): string[] {
  if (!param) return [];
  return param.split(",").map((s) => s.trim()).filter(Boolean);
}

export async function generateMetadata({
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const params = await searchParams;
  const parts: string[] = [];

  const model = getParam(params, "model");
  const category = getParam(params, "category");
  const search = getParam(params, "search");

  if (model) parts.push(model);
  if (category) parts.push(category);
  if (search) parts.push(`"${search}"`);

  const suffix = parts.length > 0 ? ` — ${parts.join(", ")}` : "";

  return {
    title: `Каталог автодеталей${suffix} | ${SITE_NAME}`,
    description: `Каталог автозапчастей из США для пикапов и SUV${suffix}. Подвеска, автосвет, аксессуары.`,
  };
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;

  const modelSlugs = parseSlugs(getParam(params, "model"));
  const categorySlugs = parseSlugs(getParam(params, "category"));
  const brandSlugs = parseSlugs(getParam(params, "brand"));
  const subcategorySlugs = parseSlugs(getParam(params, "subcategory"));
  const search = getParam(params, "search");

  const filters = {
    modelSlugs: modelSlugs.length ? modelSlugs : undefined,
    categorySlugs: categorySlugs.length ? categorySlugs : undefined,
    productBrandSlugs: brandSlugs.length ? brandSlugs : undefined,
    subcategorySlugs: subcategorySlugs.length ? subcategorySlugs : undefined,
    search: search || undefined,
  };

  // Cached reference data + first page of products + available filter counts.
  // Infinite scroll loads further pages client-side via /api/products.
  const [models, categories, productBrands, result, availableFilters] = await Promise.all([
    getCachedModels(),
    getCachedCategories(),
    getCachedProductBrands(),
    getProducts({ ...filters, page: 1 }).catch(() => ({
      products: [], total: 0, page: 1, pageSize: 12, totalPages: 0,
    })),
    getAvailableFilters(filters).catch(() => ({
      categories: [], subcategories: [], models: [], brands: [],
    })),
  ]);

  // Subcategories belonging to the selected categories (for the filter sidebar)
  const subcategoryOptions = categorySlugs.length
    ? categories
        .filter((c) => categorySlugs.includes(c.slug))
        .flatMap((c) => c.subcategories.map((s) => ({ slug: s.slug, name: s.name })))
    : [];

  // Dynamic heading
  const activeModels = modelSlugs.length
    ? models.filter((m) => modelSlugs.includes(m.slug))
    : [];
  const activeCategories = categorySlugs.length
    ? categories.filter((c) => categorySlugs.includes(c.slug))
    : [];

  let heading = "Каталог автодеталей";
  if (activeModels.length === 1 && activeCategories.length === 1) {
    heading = `${activeCategories[0].name} для ${activeModels[0].displayName}`;
  } else if (activeModels.length === 1) {
    heading = `Запчасти для ${activeModels[0].displayName}`;
  } else if (activeCategories.length === 1) {
    heading = activeCategories[0].name;
  } else if (activeModels.length > 1) {
    heading = `Запчасти для ${activeModels.length} моделей`;
  } else if (activeCategories.length > 1) {
    heading = `${activeCategories.map((c) => c.name).join(", ")}`;
  }

  // Decimal price isn't safe to pass to a Client Component — convert to number
  const initialProducts = result.products.map((p) => ({
    ...p,
    price: p.price != null ? Number(p.price) : null,
  }));

  // Active filters as removable chips
  const allSubcategories = categories.flatMap((c) => c.subcategories);
  const activeFilters: ActiveFilter[] = [
    ...modelSlugs.map((slug) => ({
      type: "model" as const,
      value: slug,
      label: models.find((m) => m.slug === slug)?.displayName ?? slug,
    })),
    ...categorySlugs.map((slug) => ({
      type: "category" as const,
      value: slug,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
    })),
    ...subcategorySlugs.map((slug) => ({
      type: "subcategory" as const,
      value: slug,
      label: allSubcategories.find((s) => s.slug === slug)?.name ?? slug,
    })),
    ...brandSlugs.map((slug) => ({
      type: "brand" as const,
      value: slug,
      label: productBrands.find((b) => b.slug === slug)?.name ?? slug,
    })),
    ...(search ? [{ type: "search" as const, value: search, label: `Поиск: ${search}` }] : []),
  ];

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {heading}
          </h1>
          <span
            className="text-sm text-muted-foreground"
            role="status"
            aria-live="polite"
          >
            {result.total > 0
              ? `${result.total} ${result.total === 1 ? "товар" : result.total < 5 ? "товара" : "товаров"}`
              : ""}
          </span>
        </div>
        {search && (
          <p className="mt-1 text-sm text-muted-foreground">
            Результаты поиска: &laquo;{search}&raquo;
          </p>
        )}

        <div className="mt-6 flex flex-col lg:flex-row lg:gap-8">
          <Suspense fallback={null}>
            <FilterSidebar
              models={models}
              categories={categories}
              subcategories={subcategoryOptions}
              productBrands={productBrands}
              availableFilters={availableFilters}
            />
          </Suspense>

          <div className="min-w-0 flex-1">
            <ActiveFilterChips filters={activeFilters} />
            <ProductGridInfinite
              initialProducts={initialProducts}
              total={result.total}
              totalPages={result.totalPages}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
