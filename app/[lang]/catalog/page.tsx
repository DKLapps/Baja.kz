import type { Metadata } from "next";
import { Suspense } from "react";
import { getCachedCatalog } from "@/server/queries/products";
import { defaultOgImage, localeAlternates } from "@/lib/metadata";
import { LOCALES, OG_LOCALE, toLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName, subcategoryName } from "@/lib/i18n/names";
import { fmt, plural } from "@/lib/i18n/format";
import { getCachedModels } from "@/server/queries/models";
import { getCachedCategories } from "@/server/queries/categories";
import { getCachedProductBrands } from "@/server/queries/brands";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ProductGridInfinite } from "@/components/catalog/product-grid-infinite";
import { ActiveFilterChips, type ActiveFilter } from "@/components/catalog/active-filter-chips";
import { LandingContent } from "@/components/blocks/landing-content";
import { getCategoryContent } from "@/lib/category-content";

type CatalogPageProps = {
  params: Promise<{ lang: string }>;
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

/** Languages a catalog URL's text exists in: a category listing needs its landing copy translated. */
function catalogLanguages(p: ParsedParams): readonly Locale[] {
  if (p.categorySlugs.length !== 1) return LOCALES;
  return LOCALES.filter((l) => l === "ru" || getCategoryContent(p.categorySlugs[0], l));
}

export async function generateMetadata({
  params,
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const t = getDictionary(locale).catalogPage;
  const p = parseParams(await searchParams);
  const seo = catalogSeo(p);
  const [models, categories, productBrands] = await Promise.all([
    getCachedModels().catch(() => []),
    getCachedCategories().catch(() => []),
    getCachedProductBrands().catch(() => []),
  ]);

  const catRow = p.categorySlugs.length === 1 ? categories.find((c) => c.slug === p.categorySlugs[0]) : undefined;
  const cat = catRow && { ...catRow, name: categoryName(locale, catRow.slug, catRow.name) };
  const subRow = catRow && p.subcategorySlugs.length === 1
    ? catRow.subcategories.find((s) => s.slug === p.subcategorySlugs[0])
    : undefined;
  const sub = subRow && { ...subRow, name: subcategoryName(locale, subRow.slug, subRow.name) };
  const model = p.modelSlugs.length === 1 ? models.find((m) => m.slug === p.modelSlugs[0]) : undefined;
  const brand = p.brandSlugs.length === 1 ? productBrands.find((b) => b.slug === p.brandSlugs[0]) : undefined;

  let title = t.title;
  let description = t.description;
  if (p.search) {
    title = fmt(t.searchTitle, { q: p.search });
  } else if (sub && cat) {
    title = fmt(t.subcategoryTitle, { sub: sub.name, cat: cat.name.toLowerCase() });
    description = fmt(t.subcategoryDescription, { sub: sub.name });
  } else if (cat && !model && !brand) {
    title = fmt(t.categoryTitle, { title: t.categoryTitles[cat.slug] ?? cat.name });
    // the admin's description is Russian
    description = cat.description && locale === "ru" ? fmt(t.categoryDescription, { text: cat.description }) : description;
  } else if (model || brand || cat) {
    title = [cat?.name ?? t.parts, model ? fmt(t.forModel, { model: model.displayName }) : null, brand?.name].filter(Boolean).join(" ");
  }
  if (p.page > 1) title = fmt(t.pageSuffix, { title, n: p.page });

  const available = catalogLanguages(p);
  const alternates = localeAlternates(seo.canonical, locale, seo.index ? available : [locale]);
  const index = seo.index && available.includes(locale);
  return {
    title,
    description,
    alternates,
    robots: index ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      type: "website",
      locale: OG_LOCALE[locale],
      images: [defaultOgImage(locale)],
    },
  };
}

export default async function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const locale = toLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.catalogPage;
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
  const [models, categoryRows, productBrands, result] = await Promise.all([
    getCachedModels(),
    getCachedCategories(),
    getCachedProductBrands(),
    getCachedCatalog({ ...filters, page }).catch(() => ({
      products: [], total: 0, page, pageSize: 12, totalPages: 0,
      availableFilters: { categories: [], subcategories: [], models: [], brands: [] },
    })),
  ]);
  const { availableFilters } = result;
  const categories = categoryRows.map((c) => ({
    ...c,
    name: categoryName(locale, c.slug, c.name),
    subcategories: c.subcategories.map((s) => ({ ...s, name: subcategoryName(locale, s.slug, s.name) })),
  }));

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

  let heading = t.heading;
  if (activeModels.length === 1 && activeCategories.length === 1) {
    heading = fmt(t.categoryForModel, { cat: activeCategories[0].name, model: activeModels[0].displayName });
  } else if (activeModels.length === 1) {
    heading = fmt(t.partsForModel, { model: activeModels[0].displayName });
  } else if (activeCategories.length === 1) {
    heading = t.categoryTitles[activeCategories[0].slug] ?? activeCategories[0].name;
  } else if (activeModels.length > 1) {
    heading = plural(locale, activeModels.length, t.partsForModels);
  } else if (activeCategories.length > 1) {
    heading = `${activeCategories.map((c) => c.name).join(", ")}`;
  }

  // Category landing copy only on the indexable listing (one category, page 1)
  const categoryCopy =
    activeCategories.length === 1 && !modelSlugs.length && !brandSlugs.length && !search && page === 1
      ? getCategoryContent(activeCategories[0].slug, locale)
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
    ...(search ? [{ type: "search" as const, value: search, label: fmt(t.searchChip, { q: search }) }] : []),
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
            {result.total > 0 ? plural(locale, result.total, t.productCount) : ""}
          </span>
        </div>
        {search && (
          <p className="mt-1 text-sm text-muted-foreground">
            {fmt(t.searchResults, { q: search })}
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
            title={fmt(t.howToChoose, { cat: activeCategories[0].name })}
            faqTitle={dict.landing.faqTitle}
            paragraphs={categoryCopy.intro}
            faq={categoryCopy.faq}
          />
        </div>
      )}
    </section>
  );
}
