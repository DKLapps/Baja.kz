import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Published and already due: a post with a future publishedAt is scheduled
 * and appears by itself once the date passes (pages revalidate hourly).
 */
export function visiblePostsWhere(): Prisma.BlogPostWhereInput {
  return {
    isPublished: true,
    OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
  };
}

export async function getBlogPosts() {
  return prisma.blogPost.findMany({
    where: visiblePostsWhere(),
    orderBy: { publishedAt: "desc" },
  });
}

/** Deduped per request: generateMetadata and the page share one query. */
export const getBlogPostBySlug = cache(async (slug: string) => {
  return prisma.blogPost.findFirst({
    where: { slug, ...visiblePostsWhere() },
  });
});
