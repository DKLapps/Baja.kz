import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { unstable_cache } from "next/cache";
import { productCardSelect } from "./products";

export const getCachedModels = unstable_cache(
  async () => {
    return withDbRetry(() => prisma.model.findMany({
      where: { isPublished: true },
      include: {
        brand: true,
        _count: { select: { compatibilities: true } },
      },
      orderBy: { name: "asc" },
    }));
  },
  ["models"],
  { revalidate: 3600, tags: ["models"] }
);

export async function getModels() {
  return prisma.model.findMany({
    where: { isPublished: true },
    include: { brand: true },
    orderBy: { name: "asc" },
  });
}

export const getModelBySlug = cache(async (slug: string) => {
  return prisma.model.findUnique({
    where: { slug, isPublished: true },
    include: {
      brand: true,
      generations: {
        where: { isPublished: true },
        orderBy: { yearFrom: "asc" },
      },
    },
  });
});

/** Latest products for a model page (card fields only) + total count. */
export async function getModelWithProducts(modelSlug: string, limit = 8) {
  const model = await prisma.model.findUnique({
    where: { slug: modelSlug, isPublished: true },
    select: { id: true },
  });
  if (!model) return null;

  const where = {
    isPublished: true,
    compatibilities: { some: { modelId: model.id } },
  };
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        ...productCardSelect,
        // Show this model's fitment on the card, not an arbitrary first one
        compatibilities: {
          where: { modelId: model.id },
          take: 1,
          select: { yearFrom: true, yearTo: true, model: { select: { displayName: true } } },
        },
      },
      // Products with photos first — the model page is a visual landing
      orderBy: [{ images: { _count: "desc" } }, { createdAt: "desc" }],
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total };
}

export const getModelCategories = cache(async (modelSlug: string) => {
  const model = await prisma.model.findUnique({
    where: { slug: modelSlug },
  });
  if (!model) return [];

  return prisma.category.findMany({
    where: {
      isPublished: true,
      products: {
        some: {
          isPublished: true,
          compatibilities: { some: { modelId: model.id } },
        },
      },
    },
    include: {
      subcategories: { where: { isPublished: true } },
    },
  });
});
