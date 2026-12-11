import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { unstable_cache } from "next/cache";
import { productCardSelect } from "./products";

export const getCachedCategories = unstable_cache(
  async () => {
    return withDbRetry(() => prisma.category.findMany({
      where: { isPublished: true },
      include: {
        subcategories: { where: { isPublished: true }, orderBy: { name: "asc" } },
        _count: { select: { products: { where: { isPublished: true } } } },
      },
      orderBy: { name: "asc" },
    }));
  },
  ["categories"],
  { revalidate: 3600, tags: ["categories"] }
);

export async function getCategories() {
  return prisma.category.findMany({
    where: { isPublished: true },
    include: {
      subcategories: {
        where: { isPublished: true },
        orderBy: { name: "asc" },
      },
      _count: {
        select: { products: { where: { isPublished: true } } },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug, isPublished: true },
    include: { subcategories: { where: { isPublished: true } } },
  });
}

/** Products of one category that fit one model. Deduped per request. */
export const getCategoryForModel = cache(
  async (modelSlug: string, categorySlug: string) => {
    const [model, category] = await Promise.all([
      prisma.model.findUnique({ where: { slug: modelSlug }, select: { id: true } }),
      prisma.category.findUnique({
        where: { slug: categorySlug, isPublished: true },
        select: { id: true, name: true, slug: true, description: true },
      }),
    ]);
    if (!model || !category) return null;

    const products = await prisma.product.findMany({
      where: {
        isPublished: true,
        categoryId: category.id,
        compatibilities: { some: { modelId: model.id } },
      },
      select: {
        ...productCardSelect,
        subcategory: { select: { name: true, slug: true } },
        compatibilities: {
          where: { modelId: model.id },
          take: 1,
          select: { yearFrom: true, yearTo: true, model: { select: { displayName: true } } },
        },
      },
      orderBy: [{ images: { _count: "desc" } }, { createdAt: "desc" }],
    });

    return { category, products };
  }
);
