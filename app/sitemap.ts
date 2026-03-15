import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/catalog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/delivery`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contacts`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const [models, categories, products, blogPosts] = await Promise.all([
      prisma.model.findMany({
        where: { isPublished: true },
        select: { slug: true },
      }),
      prisma.category.findMany({
        where: { isPublished: true },
        select: { slug: true },
      }),
      prisma.product.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const modelPages: MetadataRoute.Sitemap = models.map((model: typeof models[number]) => ({
      url: `${SITE_URL}/models/${model.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    // Model + category combo pages
    const modelCategoryPages: MetadataRoute.Sitemap = models.flatMap((model: typeof models[number]) =>
      categories.map((category: typeof categories[number]) => ({
        url: `${SITE_URL}/models/${model.slug}/${category.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    );

    const productPages: MetadataRoute.Sitemap = products.map((product: typeof products[number]) => ({
      url: `${SITE_URL}/catalog/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

    const blogPages: MetadataRoute.Sitemap = blogPosts.map((post: typeof blogPosts[number]) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    return [
      ...staticPages,
      ...modelPages,
      ...modelCategoryPages,
      ...productPages,
      ...blogPages,
    ];
  } catch {
    // If DB is unavailable, return only static pages
    return staticPages;
  }
}
