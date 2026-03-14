"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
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
    redirect(`/admin/blog/${post.id}/edit`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { error: "Ошибка при создании статьи." };
  }
}

export async function updateBlogPost(id: string, data: BlogFormData) {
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
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении статьи." };
  }
}

export async function deleteBlogPost(id: string) {
  try {
    await prisma.blogPost.delete({ where: { id } });
    revalidatePath("/admin/blog");
    return { success: true };
  } catch {
    return { error: "Ошибка при удалении статьи." };
  }
}
