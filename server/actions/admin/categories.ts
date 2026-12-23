"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { revalidatePublicSite } from "./revalidate-public";

type CategoryFormData = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  subcategories: {
    id?: string;
    name: string;
    slug: string;
    description: string;
    isPublished: boolean;
  }[];
};

export async function updateCategory(id: string, data: CategoryFormData) {
  await requireAdmin();

  try {
    // Get existing subcategories
    const existing = await prisma.subcategory.findMany({
      where: { categoryId: id },
      select: { id: true },
    });
    const existingIds = existing.map((s) => s.id);
    const incomingIds = data.subcategories.filter((s) => s.id).map((s) => s.id!);
    const toDelete = existingIds.filter((id) => !incomingIds.includes(id));

    await prisma.$transaction([
      // Delete removed subcategories
      ...(toDelete.length > 0
        ? [prisma.subcategory.deleteMany({ where: { id: { in: toDelete } } })]
        : []),
      // Update category
      prisma.category.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description || null,
          icon: data.icon || null,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
          isPublished: data.isPublished,
        },
      }),
      // Upsert subcategories
      ...data.subcategories.map((sub) =>
        sub.id
          ? prisma.subcategory.update({
              where: { id: sub.id },
              data: {
                name: sub.name,
                slug: sub.slug,
                description: sub.description || null,
                isPublished: sub.isPublished,
              },
            })
          : prisma.subcategory.create({
              data: {
                categoryId: id,
                name: sub.name,
                slug: sub.slug,
                description: sub.description || null,
                isPublished: sub.isPublished,
              },
            })
      ),
    ]);

    revalidatePath("/admin/categories");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при сохранении категории." };
  }
}

export async function createCategory(data: CategoryFormData) {
  await requireAdmin();

  try {
    await prisma.category.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        icon: data.icon || null,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        isPublished: data.isPublished,
        subcategories: {
          create: data.subcategories.map((sub) => ({
            name: sub.name,
            slug: sub.slug,
            description: sub.description || null,
            isPublished: sub.isPublished,
          })),
        },
      },
    });

    revalidatePath("/admin/categories");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при создании категории." };
  }
}

export async function deleteCategory(id: string) {
  await requireAdmin();

  try {
    await prisma.category.delete({ where: { id } });
    revalidatePath("/admin/categories");
    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении. Возможно, есть связанные товары." };
  }
}
