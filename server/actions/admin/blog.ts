"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { revalidatePublicSite } from "./revalidate-public";
import { redirect } from "next/navigation";

type BlogFormData = {
  title: string;
  slug: string;
  excerpt: string;
  contentMd: string;
  coverImage: string;
  author: string;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
};

export async function createBlogPost(data: BlogFormData) {
  await requireAdmin();

  try {
    const post = await prisma.blogPost.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        contentMd: data.contentMd,
        coverImage: data.coverImage || null,
        author: data.author || null,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        isPublished: data.isPublished,
      },
    });

    revalidatePath("/admin/blog");

    revalidatePublicSite();
    redirect(`/admin/blog/${post.id}/edit`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { error: "Ошибка при создании статьи." };
  }
}

export async function updateBlogPost(id: string, data: BlogFormData) {
  await requireAdmin();

  try {
    await prisma.blogPost.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        contentMd: data.contentMd,
        coverImage: data.coverImage || null,
        author: data.author || null,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        isPublished: data.isPublished,
      },
    });

    revalidatePath("/admin/blog");

    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении статьи." };
  }
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();

  try {
    await prisma.blogPost.delete({ where: { id } });
    revalidatePath("/admin/blog");
    revalidatePublicSite();
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении статьи." };
  }
}
