import { prisma } from "@/lib/prisma";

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
