import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { Prisma } from "@prisma/client";
import { expandSearchTerm } from "@/lib/search-synonyms";
import { productHeading, VEHICLE_ATTRIBUTE } from "@/lib/product-text";

/**
 * Exactly the fields ProductCard renders. Listings must not use `include:` —
 * that ships every scalar (full description, SEO fields…) into the RSC
 * payload of client grids and bloats the HTML.
 */
export const productCardSelect = {
  slug: true,
  name: true,
  priceType: true,
  price: true,
  status: true,
  productBrand: { select: { name: true, slug: true } },
  category: { select: { name: true, slug: true } },
  images: {
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
    take: 1,
    select: { url: true, alt: true },
  },
  compatibilities: {
    take: 3,
    select: { yearFrom: true, yearTo: true, model: { select: { displayName: true } } },
  },
} satisfies Prisma.ProductSelect;

export type ProductFilters = {
  modelSlugs?: string[];
  categorySlugs?: string[];
  subcategorySlugs?: string[];
  productBrandSlugs?: string[];
  search?: string;
  page?: number;
  pageSize?: number;
};

/** Build search condition across multiple fields */
function buildSearchCondition(search: string): Prisma.ProductWhereInput {
  const terms = search.trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return {};

  // Each term must match at least one field (AND between terms)
  const termConditions: Prisma.ProductWhereInput[] = terms.map((term) => {
    const or: Prisma.ProductWhereInput[] = [
      { name: { contains: term, mode: "insensitive" } },
      { sku: { contains: term, mode: "insensitive" } },
      { shortDescription: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
      { productBrand: { name: { contains: term, mode: "insensitive" } } },
      { category: { name: { contains: term, mode: "insensitive" } } },
      { subcategory: { name: { contains: term, mode: "insensitive" } } },
      { attributes: { some: { value: { contains: term, mode: "insensitive" } } } },
    ];

    // Russian part terms with no matching taxonomy name (e.g. "пружина", "лебёдка")
    const synonym = expandSearchTerm(term);
    if (synonym?.categorySlugs)
      or.push({ category: { slug: { in: synonym.categorySlugs } } });
    if (synonym?.subcategorySlugs)
      or.push({ subcategory: { slug: { in: synonym.subcategorySlugs } } });

    return { OR: or };
  });

  return termConditions.length === 1 ? termConditions[0] : { AND: termConditions };
}

function buildWhere(filters: ProductFilters): Prisma.ProductWhereInput {
  const { modelSlugs, categorySlugs, subcategorySlugs, productBrandSlugs, search } = filters;
  const where: Prisma.ProductWhereInput = { isPublished: true };

  if (categorySlugs?.length)
    where.category = { slug: { in: categorySlugs } };
  if (subcategorySlugs?.length)
    where.subcategory = { slug: { in: subcategorySlugs } };
  if (productBrandSlugs?.length)
    where.productBrand = { slug: { in: productBrandSlugs } };
  if (modelSlugs?.length)
    where.compatibilities = { some: { model: { slug: { in: modelSlugs } } } };
  if (search) {
    const searchCondition = buildSearchCondition(search);
    Object.assign(where, searchCondition);
  }

  return where;
}

export async function getProducts(filters: ProductFilters = {}) {
  const { page = 1, pageSize = 12 } = filters;
  const where = buildWhere(filters);

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: productCardSelect,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/**
 * Catalog listing + filter counts, cached per filter combination. The catalog
 * is dynamic (searchParams), so without this every visit runs ~6 queries.
 * Price is returned as a number (Decimal is not serializable).
 */
export const getCachedCatalog = unstable_cache(
  async (filters: ProductFilters) => {
    const [result, availableFilters] = await withDbRetry(() =>
      Promise.all([getProducts(filters), getAvailableFilters(filters)])
    );
    return {
      ...result,
      products: result.products.map((p) => ({
        ...p,
        price: p.price != null ? Number(p.price) : null,
      })),
      availableFilters,
    };
  },
  ["catalog"],
  { revalidate: 300, tags: ["products"] }
);

// ─── Smart filter: available options with counts ────────────────────────────

export type AvailableFilters = {
  categories: { slug: string; count: number }[];
  subcategories: { slug: string; count: number }[];
  models: { slug: string; count: number }[];
  brands: { slug: string; count: number }[];
};

export async function getAvailableFilters(filters: ProductFilters): Promise<AvailableFilters> {
  const { modelSlugs, categorySlugs, productBrandSlugs, search } = filters;

  // Base conditions that apply to all sub-queries
  const baseSearch = search ? buildSearchCondition(search) : {};

  // For subcategories: count products matching all current filters except subcategory
  const subcategoryWhere: Prisma.ProductWhereInput = {
    isPublished: true,
    ...baseSearch,
    ...(modelSlugs?.length ? { compatibilities: { some: { model: { slug: { in: modelSlugs } } } } } : {}),
    ...(productBrandSlugs?.length ? { productBrand: { slug: { in: productBrandSlugs } } } : {}),
    ...(categorySlugs?.length ? { category: { slug: { in: categorySlugs } } } : {}),
  };

  // For categories: count products matching model + brand filters (NOT category filter)
  const categoryWhere: Prisma.ProductWhereInput = {
    isPublished: true,
    ...baseSearch,
    ...(modelSlugs?.length ? { compatibilities: { some: { model: { slug: { in: modelSlugs } } } } } : {}),
    ...(productBrandSlugs?.length ? { productBrand: { slug: { in: productBrandSlugs } } } : {}),
  };

  // For models: count products matching category + brand filters (NOT model filter)
  const modelWhere: Prisma.ProductWhereInput = {
    isPublished: true,
    ...baseSearch,
    ...(categorySlugs?.length ? { category: { slug: { in: categorySlugs } } } : {}),
    ...(productBrandSlugs?.length ? { productBrand: { slug: { in: productBrandSlugs } } } : {}),
  };

  // For brands: count products matching model + category filters (NOT brand filter)
  const brandWhere: Prisma.ProductWhereInput = {
    isPublished: true,
    ...baseSearch,
    ...(modelSlugs?.length ? { compatibilities: { some: { model: { slug: { in: modelSlugs } } } } } : {}),
    ...(categorySlugs?.length ? { category: { slug: { in: categorySlugs } } } : {}),
  };

  const [categoryResults, subcategoryResults, modelResults, brandResults] = await Promise.all([
    prisma.category.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        _count: { select: { products: { where: categoryWhere } } },
      },
    }),
    // Subcategories scoped to selected categories (empty when no category chosen)
    categorySlugs?.length
      ? prisma.subcategory.findMany({
          where: { isPublished: true, category: { slug: { in: categorySlugs } } },
          select: {
            slug: true,
            _count: { select: { products: { where: subcategoryWhere } } },
          },
        })
      : Promise.resolve([] as { slug: string; _count: { products: number } }[]),
    prisma.model.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        _count: {
          select: {
            compatibilities: {
              where: { product: modelWhere },
            },
          },
        },
      },
    }),
    prisma.productBrand.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        _count: { select: { products: { where: brandWhere } } },
      },
    }),
  ]);

  return {
    categories: categoryResults.map((c) => ({ slug: c.slug, count: c._count.products })),
    subcategories: subcategoryResults.map((s) => ({ slug: s.slug, count: s._count.products })),
    models: modelResults.map((m) => ({ slug: m.slug, count: m._count.compatibilities })),
    brands: brandResults.map((b) => ({ slug: b.slug, count: b._count.products })),
  };
}

// ─── Other queries (unchanged) ──────────────────────────────────────────────

/** Deduped per request: generateMetadata and the page share one query. */
export const getProductBySlug = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug, isPublished: true },
    include: {
      productBrand: true,
      category: true,
      subcategory: true,
      images: { orderBy: { sortOrder: "asc" } },
      compatibilities: {
        include: { brand: true, model: true, generation: true },
      },
      attributes: { orderBy: { sortOrder: "asc" } },
    },
  });
});

/**
 * The sheet lists some accessories several times (a KC nut set under every
 * light family, a Baja security kit per series): one page under several slugs,
 * which Google reports as duplicates. Each such group (same brand, heading and
 * description) points its canonical at one slug, the shortest, and only that
 * slug goes into the sitemap. Returns duplicate slug → canonical slug.
 */
export const getDuplicateProductCanonicals = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const products = await withDbRetry(() => prisma.product.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        name: true,
        description: true,
        productBrandId: true,
        compatibilities: {
          select: { yearFrom: true, yearTo: true, model: { select: { displayName: true } } },
        },
        attributes: { where: { name: VEHICLE_ATTRIBUTE }, select: { name: true, value: true } },
      },
    }));
    const groups = new Map<string, string[]>();
    for (const p of products) {
      const key = [p.productBrandId, productHeading(p), p.description?.trim() ?? ""].join("\u0000");
      groups.set(key, [...(groups.get(key) ?? []), p.slug]);
    }
    const canonical: Record<string, string> = {};
    for (const slugs of groups.values()) {
      const [first, ...rest] = slugs.sort((a, b) => a.length - b.length || a.localeCompare(b));
      for (const slug of rest) canonical[slug] = first;
    }
    return canonical;
  },
  ["duplicate-product-canonicals"],
  { revalidate: 3600, tags: ["products"] }
);

export async function getFeaturedProducts(limit = 8) {
  const featured = await prisma.product.findMany({
    where: { isPublished: true, isFeatured: true },
    select: productCardSelect,
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  if (featured.length >= 4) return featured;
  // No curated picks yet → show products that have a photo, so the home page
  // block is never empty or full of placeholders.
  const fill = await prisma.product.findMany({
    where: {
      isPublished: true,
      isFeatured: false,
      images: { some: {} },
      priceType: "fixed",
    },
    select: productCardSelect,
    take: limit - featured.length,
    orderBy: { updatedAt: "desc" },
  });
  return [...featured, ...fill];
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit = 4
) {
  return prisma.product.findMany({
    where: {
      isPublished: true,
      categoryId,
      id: { not: productId },
    },
    select: productCardSelect,
    take: limit,
    // Products with photos first — related blocks are mostly visual
    orderBy: [{ images: { _count: "desc" } }, { createdAt: "desc" }],
  });
}
