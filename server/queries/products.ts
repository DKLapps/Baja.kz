import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export type ProductFilters = {
  modelSlugs?: string[];
  categorySlugs?: string[];
  subcategorySlug?: string;
  productBrandSlugs?: string[];
  search?: string;
  page?: number;
  pageSize?: number;
};

function buildWhere(filters: ProductFilters): Prisma.ProductWhereInput {
  const { modelSlugs, categorySlugs, subcategorySlug, productBrandSlugs, search } = filters;
  const where: Prisma.ProductWhereInput = { isPublished: true };

  if (categorySlugs?.length)
    where.category = { slug: { in: categorySlugs } };
  if (subcategorySlug)
    where.subcategory = { slug: subcategorySlug };
  if (productBrandSlugs?.length)
    where.productBrand = { slug: { in: productBrandSlugs } };
  if (modelSlugs?.length)
    where.compatibilities = { some: { model: { slug: { in: modelSlugs } } } };
  if (search)
    where.name = { contains: search, mode: "insensitive" };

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
  models: { slug: string; count: number }[];
  brands: { slug: string; count: number }[];
};

export async function getAvailableFilters(filters: ProductFilters): Promise<AvailableFilters> {
  const { modelSlugs, categorySlugs, productBrandSlugs, search } = filters;

  // Base conditions that apply to all sub-queries
  const baseSearch = search ? { name: { contains: search, mode: "insensitive" as const } } : {};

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

  const [categoryResults, modelResults, brandResults] = await Promise.all([
    prisma.category.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        _count: { select: { products: { where: categoryWhere } } },
      },
    }),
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
