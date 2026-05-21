import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { expandSearchTerm } from "@/lib/search-synonyms";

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
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        productBrand: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
        compatibilities: { include: { model: { select: { displayName: true } } }, take: 3 },
      },
      orderBy: { createdAt: "desc" },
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

export async function getProductBySlug(slug: string) {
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
}

export async function getFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { isPublished: true, isFeatured: true },
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      productBrand: true,
      category: true,
      compatibilities: { include: { model: true }, take: 3 },
    },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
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
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      productBrand: true,
      compatibilities: { include: { model: true }, take: 2 },
    },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}
