import type { Metadata } from "next";
import { Suspense } from "react";
import { getCachedCatalog } from "@/server/queries/products";
import { absoluteUrl, DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { getCachedModels } from "@/server/queries/models";
import { getCachedCategories } from "@/server/queries/categories";
import { getCachedProductBrands } from "@/server/queries/brands";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ProductGridInfinite } from "@/components/catalog/product-grid-infinite";
import { ActiveFilterChips, type ActiveFilter } from "@/components/catalog/active-filter-chips";
import { LandingContent } from "@/components/blocks/landing-content";
import { getCategoryContent } from "@/lib/category-content";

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

type ParsedParams = ReturnType<typeof parseParams>;

function parseParams(params: Record<string, string | string[] | undefined>) {
  return {
    modelSlugs: parseSlugs(getParam(params, "model")),
    categorySlugs: parseSlugs(getParam(params, "category")),
    brandSlugs: parseSlugs(getParam(params, "brand")),
    subcategorySlugs: parseSlugs(getParam(params, "subcategory")),
    search: getParam(params, "search").trim(),
    page: Math.max(1, Math.floor(Number(getParam(params, "page"))) || 1),
  };
}

/**
 * Indexing policy for faceted URLs. Only the bare catalog and single-category
 * listings are indexable; model/brand filters canonicalize to their landing
 * pages; everything else (search, multi-select) is noindex,follow.
 */
function catalogSeo(p: ParsedParams): { canonical: string; index: boolean } {
  const { modelSlugs: m, categorySlugs: c, brandSlugs: b, subcategorySlugs: sc, search, page } = p;
  const pageSuffix = (sep: string) => (page > 1 ? `${sep}page=${page}` : "");
  if (search) return { canonical: "/catalog", index: false };

  const none = !m.length && !c.length && !b.length && !sc.length;
  if (none) return { canonical: `/catalog${pageSuffix("?")}`, index: true };

  if (c.length === 1 && !m.length && !b.length && sc.length <= 1) {
    const sub = sc.length ? `&subcategory=${sc[0]}` : "";
    return { canonical: `/catalog?category=${c[0]}${sub}${pageSuffix("&")}`, index: true };
  }
  if (m.length === 1 && !b.length && !sc.length && c.length <= 1) {
    return { canonical: c.length ? `/${m[0]}/${c[0]}` : `/${m[0]}`, index: false };
  }
  if (b.length === 1 && !m.length && !c.length && !sc.length) {
    return { canonical: `/brand/${b[0]}`, index: false };
  }
  return { canonical: "/catalog", index: false };
}

const CATEGORY_TITLES: Record<string, string> = {
  suspension: "Подвеска для пикапов и внедорожников",
  lighting: "Автосвет и LED-оптика для внедорожников",
  accessories: "Аксессуары для пикапов и SUV",
  recovery: "Снаряжение для эвакуации и самовытаскивания",
  expedition: "Экспедиционное снаряжение и канистры",
};

export async function generateMetadata({
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const p = parseParams(await searchParams);
  const seo = catalogSeo(p);
  const [models, categories, productBrands] = await Promise.all([
    getCachedModels().catch(() => []),
    getCachedCategories().catch(() => []),
    getCachedProductBrands().catch(() => []),
  ]);

  const cat = p.categorySlugs.length === 1 ? categories.find((c) => c.slug === p.categorySlugs[0]) : undefined;
  const sub = cat && p.subcategorySlugs.length === 1
    ? cat.subcategories.find((s) => s.slug === p.subcategorySlugs[0])
    : undefined;
  const model = p.modelSlugs.length === 1 ? models.find((m) => m.slug === p.modelSlugs[0]) : undefined;
  const brand = p.brandSlugs.length === 1 ? productBrands.find((b) => b.slug === p.brandSlugs[0]) : undefined;

  let title = "Каталог автозапчастей и тюнинга из США для пикапов и SUV";
  let description =
    "Каталог запчастей из США для пикапов и внедорожников: подвеска FOX, King Shocks, ICON, LED-свет Baja Designs и Rigid, снаряжение MAXTRAX и RotopaX. Доставка по Казахстану.";
  if (p.search) {
    title = `Поиск «${p.search}» — каталог запчастей`;
  } else if (sub && cat) {
    title = `${sub.name} — ${cat.name.toLowerCase()} для пикапов и SUV`;
    description = `${sub.name} из США для пикапов и внедорожников. Подбор по модели, доставка по Казахстану, консультация в WhatsApp.`;
  } else if (cat && !model && !brand) {
    title = `${CATEGORY_TITLES[cat.slug] ?? cat.name} — купить в Казахстане`;
    description = cat.description
      ? `${cat.description}. Оригинальные бренды из США, доставка по Казахстану.`
      : description;
  } else if (model || brand || cat) {
    const parts = [cat?.name ?? "Запчасти", model ? `для ${model.displayName}` : null, brand?.name].filter(Boolean);
    title = parts.join(" ");
  }
  if (p.page > 1) title = `${title} — страница ${p.page}`;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(seo.canonical) },
    robots: seo.index ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: absoluteUrl(seo.canonical), type: "website", locale: "ru_KZ", images: [DEFAULT_OG_IMAGE] },
  };
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const parsed = parseParams(await searchParams);
  const { modelSlugs, categorySlugs, brandSlugs, subcategorySlugs, search, page } = parsed;

  const filters = {
    modelSlugs: modelSlugs.length ? modelSlugs : undefined,
    categorySlugs: categorySlugs.length ? categorySlugs : undefined,
    productBrandSlugs: brandSlugs.length ? brandSlugs : undefined,
    subcategorySlugs: subcategorySlugs.length ? subcategorySlugs : undefined,
    search: search || undefined,
  };

  // Cached reference data + first page of products + available filter counts.
  // Infinite scroll loads further pages client-side via /api/products.
  const [models, categories, productBrands, result] = await Promise.all([
    getCachedModels(),
    getCachedCategories(),
    getCachedProductBrands(),
    getCachedCatalog({ ...filters, page }).catch(() => ({
      products: [], total: 0, page, pageSize: 12, totalPages: 0,
      availableFilters: { categories: [], subcategories: [], models: [], brands: [] },
    })),
  ]);
  const { availableFilters } = result;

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

  let heading = "Каталог автозапчастей";
  if (activeModels.length === 1 && activeCategories.length === 1) {
    heading = `${activeCategories[0].name} для ${activeModels[0].displayName}`;
  } else if (activeModels.length === 1) {
    heading = `Запчасти для ${activeModels[0].displayName}`;
  } else if (activeCategories.length === 1) {
    heading = CATEGORY_TITLES[activeCategories[0].slug] ?? activeCategories[0].name;
  } else if (activeModels.length > 1) {
    heading = `Запчасти для ${activeModels.length} моделей`;
  } else if (activeCategories.length > 1) {
    heading = `${activeCategories.map((c) => c.name).join(", ")}`;
  }

  // Category landing copy only on the indexable listing (one category, page 1)
  const categoryCopy =
    activeCategories.length === 1 && !modelSlugs.length && !brandSlugs.length && !search && page === 1
      ? getCategoryContent(activeCategories[0].slug)
      : null;

  // getCachedCatalog already converts Decimal price to a number
  const initialProducts = result.products;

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
              initialPage={page}
              total={result.total}
              totalPages={result.totalPages}
            />
          </div>
        </div>
      </div>

      {categoryCopy && (
        <div className="mt-12">
          <LandingContent
            title={`${activeCategories[0].name}: как выбрать`}
            paragraphs={categoryCopy.intro}
            faq={categoryCopy.faq}
          />
        </div>
      )}
    </section>
  );
}
