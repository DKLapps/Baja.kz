import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { visiblePostsWhere } from "@/server/queries/blog";
import { getDuplicateProductCanonicals } from "@/server/queries/products";
import { getModelContent } from "@/lib/model-content";
import { getBrandCopy } from "@/lib/brand-content";
import { getCategoryContent } from "@/lib/category-content";
import { absoluteUrl } from "@/lib/metadata";
import { HREFLANG, LOCALES, localePath, type Locale } from "@/lib/i18n/config";
import { blogPostTranslated, productTranslated } from "@/lib/i18n/translations";
import { productImageSrc } from "@/lib/images";

/**
 * Next writes sitemap values into the XML verbatim, so an image URL with a
 * query string ("?v=1&width=1600") broke the whole file for Google. Escape
 * it, and make self-hosted photos ("/images/products/…") absolute.
 */
function sitemapImageUrl(url: string): string {
  return absoluteUrl(productImageSrc(url))
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

/**
 * One entry per language the page is translated into (`available`, as the
 * page's own hreflang uses), each listing the others as alternates.
 * kk/en versions of untranslated pages are noindex and stay out.
 */
function localized(
  path: string,
  available: readonly Locale[],
  entry: Omit<Entry, "url" | "alternates">
): MetadataRoute.Sitemap {
  const languages =
    available.length > 1
      ? Object.fromEntries(available.map((l) => [HREFLANG[l], absoluteUrl(localePath(l, path))]))
      : undefined;
  return available.map((l) => ({
    ...entry,
    url: absoluteUrl(localePath(l, path)),
    ...(languages && { alternates: { languages } }),
  }));
}


const STATIC_PAGES: { path: string; changeFrequency: Entry["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/catalog", changeFrequency: "daily", priority: 0.9 },
  { path: "/delivery", changeFrequency: "monthly", priority: 0.5 },
  { path: "/payment", changeFrequency: "monthly", priority: 0.4 },
  { path: "/warranty", changeFrequency: "monthly", priority: 0.4 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.4 },
  { path: "/about", changeFrequency: "monthly", priority: 0.4 },
  { path: "/contacts", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.1 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.1 },
];

/**
 * Only URLs that resolve to an indexable 200 page belong here. Routes:
 * /{model}, /{model}/{category}, /product/{slug}, /brand/{slug}, /blog/{slug},
 * and single-category catalog listings (/catalog?category=…).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // Static pages and the home page are fully translated (dictionaries + lib/content/pages)
  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.flatMap((p) =>
    localized(p.path, LOCALES, {
      lastModified: now,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })
  );

  try {
    const [products, categories, productBrands, modelCategoryPairs, blogPosts, models, duplicates] =
      await Promise.all([
        prisma.product.findMany({
          where: { isPublished: true },
          select: {
            slug: true,
            updatedAt: true,
            description: true,
            shortDescription: true,
            translations: true,
            images: { orderBy: { sortOrder: "asc" }, take: 3, select: { url: true } },
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.category.findMany({
          where: { isPublished: true, products: { some: { isPublished: true } } },
          select: { slug: true },
        }),
        prisma.productBrand.findMany({
          where: { isPublished: true, products: { some: { isPublished: true } } },
          select: { slug: true },
        }),
        // Distinct (model, category) pairs that actually have published products
        prisma.productCompatibility.findMany({
          where: {
            model: { isPublished: true },
            product: { isPublished: true, category: { isPublished: true } },
          },
          select: {
            model: { select: { slug: true } },
            product: { select: { updatedAt: true, category: { select: { slug: true } } } },
          },
        }),
        prisma.blogPost.findMany({
          where: visiblePostsWhere(),
          select: { slug: true, updatedAt: true, translations: true },
        }),
        prisma.model.findMany({ where: { isPublished: true }, select: { slug: true } }),
        getDuplicateProductCanonicals(),
      ]);

    const latestProductUpdate = products[0]?.updatedAt ?? now;

    const modelLastMod = new Map<string, Date>();
    const comboLastMod = new Map<string, Date>();
    for (const row of modelCategoryPairs) {
      const m = row.model.slug;
      const key = `${m}/${row.product.category.slug}`;
      const ts = row.product.updatedAt;
      if (!modelLastMod.has(m) || modelLastMod.get(m)! < ts) modelLastMod.set(m, ts);
      if (!comboLastMod.has(key) || comboLastMod.get(key)! < ts) comboLastMod.set(key, ts);
    }

    // Models without products are indexable landings when they have copy
    for (const m of models) {
      if (!modelLastMod.has(m.slug) && getModelContent(m.slug)) modelLastMod.set(m.slug, latestProductUpdate);
    }

    // kk/en model landings (and their category pages) need translated copy
    const modelLanguages = (slug: string) =>
      LOCALES.filter((l) => l === "ru" || !!getModelContent(slug, l));

    const modelEntries: MetadataRoute.Sitemap = [...modelLastMod].flatMap(([slug, lastModified]) =>
      localized(`/${slug}`, modelLanguages(slug), { lastModified, changeFrequency: "weekly", priority: 0.8 })
    );

    const comboEntries: MetadataRoute.Sitemap = [...comboLastMod].flatMap(([path, lastModified]) =>
      localized(`/${path}`, modelLanguages(path.split("/")[0]), {
        lastModified,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    );

    const categoryEntries: MetadataRoute.Sitemap = categories.flatMap((c) =>
      localized(
        `/catalog?category=${c.slug}`,
        LOCALES.filter((l) => l === "ru" || !!getCategoryContent(c.slug, l)),
        { lastModified: latestProductUpdate, changeFrequency: "weekly", priority: 0.8 }
      )
    );

    const brandEntries: MetadataRoute.Sitemap = productBrands.flatMap((b) =>
      localized(
        `/brand/${b.slug}`,
        LOCALES.filter((l) => l === "ru" || !!getBrandCopy(b.slug, l)),
        { lastModified: latestProductUpdate, changeFrequency: "weekly", priority: 0.6 }
      )
    );

    // copies of another product's page are left to their canonical slug
    const productEntries: MetadataRoute.Sitemap = products
      .filter((p) => !duplicates[p.slug])
      .flatMap((p) =>
        localized(
          `/product/${p.slug}`,
          LOCALES.filter((l) => productTranslated(p, l)),
          {
            lastModified: p.updatedAt,
            changeFrequency: "weekly",
            priority: 0.6,
            ...(p.images.length > 0 && { images: p.images.map((i) => sitemapImageUrl(i.url)) }),
          }
        )
      );

    const blogEntries: MetadataRoute.Sitemap = blogPosts.flatMap((post) =>
      localized(
        `/blog/${post.slug}`,
        LOCALES.filter((l) => blogPostTranslated(post, l)),
        { lastModified: post.updatedAt, changeFrequency: "monthly", priority: 0.5 }
      )
    );

    if (blogPosts.length > 0) {
      staticEntries.push(
        ...localized(
          "/blog",
          LOCALES.filter((l) => blogPosts.some((p) => blogPostTranslated(p, l))),
          {
            lastModified: blogPosts.reduce((d, p) => (p.updatedAt > d ? p.updatedAt : d), blogPosts[0].updatedAt),
            changeFrequency: "weekly",
            priority: 0.5,
          }
        )
      );
    }

    return [
      ...staticEntries,
      ...categoryEntries,
      ...modelEntries,
      ...comboEntries,
      ...brandEntries,
      ...productEntries,
      ...blogEntries,
    ];
  } catch {
    // If DB is unavailable, return only static pages
    return staticEntries;
  }
}
