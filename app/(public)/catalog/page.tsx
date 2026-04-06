import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/constants";
import { getProducts } from "@/server/queries/products";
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

  const modelSlug = getParam(params, "model");
  const categorySlug = getParam(params, "category");
  const brandSlug = getParam(params, "brand");
  const search = getParam(params, "search");
  const page = Math.max(1, Number(getParam(params, "page")) || 1);

  // Cached reference data loads fast; product query depends on filters
  const [models, categories, productBrands] = await Promise.all([
    getCachedModels(),
    getCachedCategories(),
    getCachedProductBrands(),
  ]);

  let result: Awaited<ReturnType<typeof getProducts>> = {
    products: [],
    total: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0,
  };

  try {
    result = await getProducts({
      modelSlug: modelSlug || undefined,
      categorySlug: categorySlug || undefined,
      productBrandSlug: brandSlug || undefined,
      search: search || undefined,
      page,
    });
  } catch {
    // DB unavailable
  }

  // Dynamic heading
  const activeModel = modelSlug
    ? models.find((m) => m.slug === modelSlug)
    : null;
  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : null;

  let heading = "Каталог автодеталей";
  if (activeModel && activeCategory) {
    heading = `${activeCategory.name} для ${activeModel.displayName}`;
  } else if (activeModel) {
    heading = `Запчасти для ${activeModel.displayName}`;
  } else if (activeCategory) {
    heading = activeCategory.name;
  }

  // Pagination params
  const cleanParams: Record<string, string> = {};
  if (modelSlug) cleanParams.model = modelSlug;
  if (categorySlug) cleanParams.category = categorySlug;
  if (brandSlug) cleanParams.brand = brandSlug;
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
