import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const getCachedCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      where: { isPublished: true },
      include: {
        subcategories: { where: { isPublished: true }, orderBy: { name: "asc" } },
        _count: { select: { products: { where: { isPublished: true } } } },
      },
      orderBy: { name: "asc" },
    });
  },
  ["categories"],
  { revalidate: 3600 }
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

export async function getCategoryForModel(
  modelSlug: string,
  categorySlug: string
) {
  const model = await prisma.model.findUnique({
    where: { slug: modelSlug },
  });
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });
  if (!model || !category) return null;

  const products = await prisma.product.findMany({
    where: {
      isPublished: true,
      categoryId: category.id,
      compatibilities: { some: { modelId: model.id } },
    },
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      productBrand: true,
      subcategory: true,
      compatibilities: {
        where: { modelId: model.id },
        include: { generation: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return { model, category, products };
}
