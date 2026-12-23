"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { revalidatePublicSite } from "./revalidate-public";

type ModelFormData = {
  name: string;
  slug: string;
  displayName: string;
  brandId: string;
  yearFrom: string;
  yearTo: string;
  shortDescription: string;
  longDescription: string;
  heroImage: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  generations: {
    id?: string;
    name: string;
    slug: string;
    yearFrom: string;
    yearTo: string;
    notes: string;
    isPublished: boolean;
  }[];
};

export async function updateModel(id: string, data: ModelFormData) {
  await requireAdmin();

  try {
    const existing = await prisma.generation.findMany({
      where: { modelId: id },
      select: { id: true },
    });
    const existingIds = existing.map((g) => g.id);
    const incomingIds = data.generations.filter((g) => g.id).map((g) => g.id!);
    const toDelete = existingIds.filter((id) => !incomingIds.includes(id));

    await prisma.$transaction([
      ...(toDelete.length > 0
        ? [prisma.generation.deleteMany({ where: { id: { in: toDelete } } })]
        : []),
      prisma.model.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          displayName: data.displayName,
          brandId: data.brandId,
          yearFrom: data.yearFrom ? parseInt(data.yearFrom) : null,
          yearTo: data.yearTo ? parseInt(data.yearTo) : null,
          shortDescription: data.shortDescription || null,
          longDescription: data.longDescription || null,
          heroImage: data.heroImage || null,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
          isPublished: data.isPublished,
        },
      }),
      ...data.generations.map((gen) =>
        gen.id
          ? prisma.generation.update({
              where: { id: gen.id },
              data: {
                name: gen.name,
                slug: gen.slug,
                yearFrom: gen.yearFrom ? parseInt(gen.yearFrom) : null,
                yearTo: gen.yearTo ? parseInt(gen.yearTo) : null,
                notes: gen.notes || null,
                isPublished: gen.isPublished,
              },
            })
          : prisma.generation.create({
              data: {
                modelId: id,
                name: gen.name,
                slug: gen.slug,
                yearFrom: gen.yearFrom ? parseInt(gen.yearFrom) : null,
                yearTo: gen.yearTo ? parseInt(gen.yearTo) : null,
                notes: gen.notes || null,
                isPublished: gen.isPublished,
              },
            })
      ),
    ]);

    revalidatePath("/admin/models");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при сохранении модели." };
  }
}

export async function createModel(data: ModelFormData) {
  await requireAdmin();

  try {
    await prisma.model.create({
      data: {
        name: data.name,
        slug: data.slug,
        displayName: data.displayName,
        brandId: data.brandId,
        yearFrom: data.yearFrom ? parseInt(data.yearFrom) : null,
        yearTo: data.yearTo ? parseInt(data.yearTo) : null,
        shortDescription: data.shortDescription || null,
        longDescription: data.longDescription || null,
        heroImage: data.heroImage || null,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        isPublished: data.isPublished,
        generations: {
          create: data.generations.map((gen) => ({
            name: gen.name,
            slug: gen.slug,
            yearFrom: gen.yearFrom ? parseInt(gen.yearFrom) : null,
            yearTo: gen.yearTo ? parseInt(gen.yearTo) : null,
            notes: gen.notes || null,
            isPublished: gen.isPublished,
          })),
        },
      },
    });

    revalidatePath("/admin/models");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при создании модели." };
  }
}

export async function deleteModel(id: string) {
  await requireAdmin();

  try {
    await prisma.model.delete({ where: { id } });
    revalidatePath("/admin/models");
    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении. Возможно, есть связанные записи." };
  }
}
