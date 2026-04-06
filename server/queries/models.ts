import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const getCachedModels = unstable_cache(
  async () => {
    return prisma.model.findMany({
      where: { isPublished: true },
      include: {
        brand: true,
        _count: { select: { compatibilities: true } },
      },
      orderBy: { name: "asc" },
    });
  },
  ["models"],
  { revalidate: 3600 }
);

export async function getModels() {
  return prisma.model.findMany({
    where: { isPublished: true },
    include: { brand: true },
    orderBy: { name: "asc" },
  });
}

export async function getModelBySlug(slug: string) {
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
}

export async function getModelWithProducts(
  modelSlug: string,
  categorySlug?: string
) {
  const model = await prisma.model.findUnique({
    where: { slug: modelSlug, isPublished: true },
    include: { brand: true, generations: true },
  });
  if (!model) return null;

  const where: Record<string, unknown> = {
    isPublished: true,
    compatibilities: { some: { modelId: model.id } },
  };
  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      productBrand: true,
      category: true,
      compatibilities: {
        where: { modelId: model.id },
        include: { generation: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return { model, products };
}

export async function getModelCategories(modelSlug: string) {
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
}
