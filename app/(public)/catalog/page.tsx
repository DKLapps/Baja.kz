import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/constants";
import { getProducts, getAvailableFilters } from "@/server/queries/products";
import { getCachedModels } from "@/server/queries/models";
import { getCachedCategories } from "@/server/queries/categories";
import { getCachedProductBrands } from "@/server/queries/brands";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ProductGrid } from "@/components/catalog/product-grid";
import { ProductGridSkeleton } from "@/components/catalog/product-grid-skeleton";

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
  const search = getParam(params, "search");
  const page = Math.max(1, Number(getParam(params, "page")) || 1);

  const filters = {
    modelSlugs: modelSlugs.length ? modelSlugs : undefined,
    categorySlugs: categorySlugs.length ? categorySlugs : undefined,
    productBrandSlugs: brandSlugs.length ? brandSlugs : undefined,
    search: search || undefined,
  };

  // Cached reference data + filtered product query + available filter counts
  const [models, categories, productBrands, result, availableFilters] = await Promise.all([
    getCachedModels(),
    getCachedCategories(),
    getCachedProductBrands(),
    getProducts({ ...filters, page }).catch(() => ({
      products: [], total: 0, page: 1, pageSize: 12, totalPages: 0,
    })),
    getAvailableFilters(filters).catch(() => ({
      categories: [], models: [], brands: [],
    })),
  ]);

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

  // Pagination params
  const cleanParams: Record<string, string> = {};
  if (modelSlugs.length) cleanParams.model = modelSlugs.join(",");
  if (categorySlugs.length) cleanParams.category = categorySlugs.join(",");
  if (brandSlugs.length) cleanParams.brand = brandSlugs.join(",");
  if (search) cleanParams.search = search;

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
              productBrands={productBrands}
              availableFilters={availableFilters}
            />
          </Suspense>

          <div className="min-w-0 flex-1">
            <Suspense fallback={<ProductGridSkeleton />}>
              <ProductGrid
                products={result.products}
                page={result.page}
                totalPages={result.totalPages}
                total={result.total}
                searchParams={cleanParams}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
