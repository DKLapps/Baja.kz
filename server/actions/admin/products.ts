"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
    redirect(`/admin/products/${product.id}/edit`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { error: "Ошибка при создании товара. Проверьте данные." };
  }
}

export async function updateProduct(id: string, data: ProductFormData) {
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
    revalidatePath(`/admin/products/${id}/edit`);
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении товара." };
  }
}

export async function deleteProduct(id: string) {
  try {
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/products");
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении товара." };
  }
}

export async function togglePublished(id: string) {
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
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении статуса." };
  }
}
