"use server";

import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { revalidatePublicSite } from "./revalidate-public";
import { redirect } from "next/navigation";

const LIST_PAGE_SIZE = 20;
const LIST_SORTABLE_FIELDS = new Set(["name", "sku", "createdAt", "status"]);

export type AdminProductRow = Awaited<
  ReturnType<typeof loadMoreProducts>
>["products"][number];

export async function loadMoreProducts(params: {
  offset: number;
  query: string;
  sort: string;
  order: "asc" | "desc";
  status: string;
  published: string;
}) {
  await requireAdmin();

  const where: Prisma.ProductWhereInput = {};
  if (params.query) {
    where.OR = [
      { name: { contains: params.query, mode: "insensitive" } },
      { sku: { contains: params.query, mode: "insensitive" } },
    ];
  }
  if (params.status) where.status = params.status;
  if (params.published === "yes") where.isPublished = true;
  if (params.published === "no") where.isPublished = false;

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    LIST_SORTABLE_FIELDS.has(params.sort)
      ? { [params.sort]: params.order }
      : { createdAt: "desc" };

  const rows = await prisma.product.findMany({
    where,
    select: {
      id: true,
      name: true,
      sku: true,
      status: true,
      isPublished: true,
      createdAt: true,
      category: { select: { name: true } },
      productBrand: { select: { name: true } },
      images: {
        select: { url: true, alt: true },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
      },
    },
    orderBy,
    skip: Math.max(0, params.offset),
    take: LIST_PAGE_SIZE + 1,
  });

  const hasMore = rows.length > LIST_PAGE_SIZE;
  return { products: rows.slice(0, LIST_PAGE_SIZE), hasMore };
}

type ProductFormData = {
  name: string;
  slug: string;
  sku: string;
  productBrandId: string;
  categoryId: string;
  subcategoryId: string;
  shortDescription: string;
  description: string;
  priceType: string;
  price: string;
  currency: string;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  isNew: boolean;
  seoTitle: string;
  seoDescription: string;
  images: { url: string; alt: string; isPrimary: boolean; sortOrder: number }[];
  compatibilities: {
    brandId: string;
    modelId: string;
    generationId: string;
    yearFrom: string;
    yearTo: string;
    compatibilityNotes: string;
  }[];
  attributes: { name: string; value: string; sortOrder: number }[];
};

export async function createProduct(data: ProductFormData) {
  await requireAdmin();

  try {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        sku: data.sku || null,
        productBrandId: data.productBrandId || null,
        categoryId: data.categoryId,
        subcategoryId: data.subcategoryId || null,
        shortDescription: data.shortDescription || null,
        description: data.description || null,
        priceType: data.priceType || "on_request",
        price: data.price ? parseFloat(data.price) : null,
        currency: data.currency || "USD",
        status: data.status || "preorder",
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,
        isNew: data.isNew,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        images: {
          create: data.images.map((img, i) => ({
            url: img.url,
            alt: img.alt || null,
            isPrimary: img.isPrimary,
            sortOrder: i,
          })),
        },
        compatibilities: {
          create: data.compatibilities
            .filter((c) => c.brandId && c.modelId)
            .map((c) => ({
              brandId: c.brandId,
              modelId: c.modelId,
              generationId: c.generationId || null,
              yearFrom: c.yearFrom ? parseInt(c.yearFrom) : null,
              yearTo: c.yearTo ? parseInt(c.yearTo) : null,
              compatibilityNotes: c.compatibilityNotes || null,
            })),
        },
        attributes: {
          create: data.attributes
            .filter((a) => a.name && a.value)
            .map((a, i) => ({
              name: a.name,
              value: a.value,
              sortOrder: i,
            })),
        },
      },
    });

    revalidatePath("/admin/products");

    revalidatePublicSite();
    redirect(`/admin/products/${product.id}/edit`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { error: "Ошибка при создании товара. Проверьте данные." };
  }
}

export async function updateProduct(id: string, data: ProductFormData) {
  await requireAdmin();

  try {
    // Delete existing relations and recreate
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId: id } }),
      prisma.productCompatibility.deleteMany({ where: { productId: id } }),
      prisma.productAttribute.deleteMany({ where: { productId: id } }),
      prisma.product.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          sku: data.sku || null,
          productBrandId: data.productBrandId || null,
          categoryId: data.categoryId,
          subcategoryId: data.subcategoryId || null,
          shortDescription: data.shortDescription || null,
          description: data.description || null,
          priceType: data.priceType || "on_request",
          price: data.price ? parseFloat(data.price) : null,
          currency: data.currency || "USD",
          status: data.status || "preorder",
          isPublished: data.isPublished,
          isFeatured: data.isFeatured,
          isNew: data.isNew,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
          images: {
            create: data.images.map((img, i) => ({
              url: img.url,
              alt: img.alt || null,
              isPrimary: img.isPrimary,
              sortOrder: i,
            })),
          },
          compatibilities: {
            create: data.compatibilities
              .filter((c) => c.brandId && c.modelId)
              .map((c) => ({
                brandId: c.brandId,
                modelId: c.modelId,
                generationId: c.generationId || null,
                yearFrom: c.yearFrom ? parseInt(c.yearFrom) : null,
                yearTo: c.yearTo ? parseInt(c.yearTo) : null,
                compatibilityNotes: c.compatibilityNotes || null,
              })),
          },
          attributes: {
            create: data.attributes
              .filter((a) => a.name && a.value)
              .map((a, i) => ({
                name: a.name,
                value: a.value,
                sortOrder: i,
              })),
          },
        },
      }),
    ]);

    revalidatePath("/admin/products");

    revalidatePublicSite();
    revalidatePath(`/admin/products/${id}/edit`);
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении товара." };
  }
}

export async function deleteProduct(id: string) {
  await requireAdmin();

  try {
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/products");
    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении товара." };
  }
}

export async function togglePublished(id: string) {
  await requireAdmin();

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      select: { isPublished: true },
    });
    if (!product) return { error: "Товар не найден." };

    await prisma.product.update({
      where: { id },
      data: { isPublished: !product.isPublished },
    });

    revalidatePath("/admin/products");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении статуса." };
  }
}
