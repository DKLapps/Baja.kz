import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const getCachedProductBrands = unstable_cache(
  async () => {
    return prisma.productBrand.findMany({
      where: { isPublished: true },
      include: {
        _count: { select: { products: { where: { isPublished: true } } } },
      },
      orderBy: { name: "asc" },
    });
  },
  ["product-brands"],
  { revalidate: 3600 }
);

export async function getBrands() {
  return prisma.brand.findMany({
    where: { isPublished: true },
    include: {
      models: { where: { isPublished: true }, orderBy: { name: "asc" } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getBrandBySlug(slug: string) {
  return prisma.brand.findUnique({
    where: { slug },
    include: { models: { where: { isPublished: true } } },
  });
}

export async function getProductBrands() {
  return prisma.productBrand.findMany({
    where: { isPublished: true },
    orderBy: { name: "asc" },
  });
}
