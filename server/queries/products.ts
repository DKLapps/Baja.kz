import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export type ProductFilters = {
  modelSlug?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  productBrandSlug?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

export async function getProducts(filters: ProductFilters = {}) {
  const {
    modelSlug,
    categorySlug,
    subcategorySlug,
    productBrandSlug,
    search,
    page = 1,
    pageSize = 12,
  } = filters;

  const where: Prisma.ProductWhereInput = { isPublished: true };

  if (categorySlug) where.category = { slug: categorySlug };
  if (subcategorySlug) where.subcategory = { slug: subcategorySlug };
  if (productBrandSlug) where.productBrand = { slug: productBrandSlug };
  if (modelSlug)
    where.compatibilities = { some: { model: { slug: modelSlug } } };
  if (search) where.name = { contains: search, mode: "insensitive" };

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
