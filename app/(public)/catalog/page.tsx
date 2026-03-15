import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/constants";
import { getProducts } from "@/server/queries/products";
import { getModels } from "@/server/queries/models";
import { getCategories } from "@/server/queries/categories";
import { getProductBrands } from "@/server/queries/brands";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ProductGrid } from "@/components/catalog/product-grid";

export const dynamic = "force-dynamic";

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

  let result: Awaited<ReturnType<typeof getProducts>> = { products: [], total: 0, page: 1, pageSize: 12, totalPages: 0 };
  let models: Awaited<ReturnType<typeof getModels>> = [];
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let productBrands: Awaited<ReturnType<typeof getProductBrands>> = [];

  try {
    [result, models, categories, productBrands] = await Promise.all([
      getProducts({
        modelSlug: modelSlug || undefined,
        categorySlug: categorySlug || undefined,
        productBrandSlug: brandSlug || undefined,
        search: search || undefined,
        page,
      }),
      getModels(),
      getCategories(),
      getProductBrands(),
    ]);
  } catch {
    // DB unavailable
  }

  // Build a dynamic heading based on active filters
  const activeModel = modelSlug
    ? models.find((m: { slug: string; displayName: string }) => m.slug === modelSlug)
    : null;
  const activeCategory = categorySlug
    ? categories.find((c: { slug: string; name: string }) => c.slug === categorySlug)
    : null;

  let heading = "Каталог автодеталей";
  if (activeModel && activeCategory) {
    heading = `${activeCategory.name} для ${activeModel.displayName}`;
  } else if (activeModel) {
    heading = `Запчасти для ${activeModel.displayName}`;
  } else if (activeCategory) {
    heading = activeCategory.name;
  }

  // Build clean searchParams for pagination
  const cleanParams: Record<string, string> = {};
  if (modelSlug) cleanParams.model = modelSlug;
  if (categorySlug) cleanParams.category = categorySlug;
  if (brandSlug) cleanParams.brand = brandSlug;
  if (search) cleanParams.search = search;

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          {heading}
        </h1>
        {search && (
          <p className="mt-1 text-sm text-muted-foreground">
            Результаты поиска: &laquo;{search}&raquo; ({result.total})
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
            <ProductGrid
              products={result.products}
              page={result.page}
              totalPages={result.totalPages}
              searchParams={cleanParams}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
