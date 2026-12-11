import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { unstable_cache } from "next/cache";
import { productCardSelect } from "./products";

export const getCachedProductBrands = unstable_cache(
  async () => {
    return withDbRetry(() => prisma.productBrand.findMany({
      where: { isPublished: true },
      include: {
        _count: { select: { products: { where: { isPublished: true } } } },
      },
      orderBy: { name: "asc" },
    }));
  },
  ["product-brands"],
  { revalidate: 3600, tags: ["product-brands"] }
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

export const getProductBrandBySlug = cache(async (slug: string) => {
  return prisma.productBrand.findUnique({
    where: { slug, isPublished: true },
    include: {
      products: {
        where: { isPublished: true },
        select: productCardSelect,
        orderBy: [{ images: { _count: "desc" } }, { createdAt: "desc" }],
      },
    },
  });
});
