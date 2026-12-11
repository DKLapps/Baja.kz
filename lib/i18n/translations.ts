import { DEFAULT_LOCALE, type Locale } from "./config";

/**
 * Kazakh / English texts of DB records, stored in the `translations` JSON
 * column (Product, BlogPost): { kk?: {...}, en?: {...} }. Russian stays in the
 * regular columns. Filled by scripts/apply-translations.ts from
 * scripts/data/translations/*.json, not by the admin.
 */
export type ProductTranslation = {
  name?: string;
  shortDescription?: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  shippingNotes?: string;
  installationNotes?: string;
  warrantyNotes?: string;
  /** Russian attribute name → [translated name, translated value] */
  attributes?: Record<string, [string, string]>;
};

export type BlogPostTranslation = {
  title?: string;
  excerpt?: string;
  contentMd?: string;
  seoTitle?: string;
  seoDescription?: string;
};

type Translations<T> = Partial<Record<Exclude<Locale, "ru">, T>>;

function pick<T>(translations: unknown, locale: Locale): T | null {
  if (locale === DEFAULT_LOCALE || !translations || typeof translations !== "object") return null;
  return ((translations as Translations<T>)[locale as Exclude<Locale, "ru">] ?? null) as T | null;
}

/** A product page counts as translated when its description is (or there is none to translate). */
export function productTranslated(
  product: { description: string | null; shortDescription: string | null; translations?: unknown },
  locale: Locale
): boolean {
  if (locale === DEFAULT_LOCALE) return true;
  const tr = pick<ProductTranslation>(product.translations, locale);
  if (!tr) return false;
  if (product.description?.trim()) return !!tr.description?.trim();
  return !product.shortDescription?.trim() || !!tr.shortDescription?.trim();
}

/** Product with its text fields replaced by the locale's translation, where there is one. */
export function localizeProduct<
  P extends {
    name: string;
    shortDescription: string | null;
    description: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    shippingNotes: string | null;
    installationNotes: string | null;
    warrantyNotes: string | null;
    attributes: { name: string; value: string }[];
    translations?: unknown;
  },
>(product: P, locale: Locale): P {
  const tr = pick<ProductTranslation>(product.translations, locale);
  if (!tr) {
    // Russian admin SEO texts must not leak into kk/en titles
    return locale === DEFAULT_LOCALE ? product : { ...product, seoTitle: null, seoDescription: null };
  }
  return {
    ...product,
    name: tr.name || product.name,
    shortDescription: tr.shortDescription ?? product.shortDescription,
    description: tr.description ?? product.description,
    seoTitle: tr.seoTitle ?? null,
    seoDescription: tr.seoDescription ?? null,
    shippingNotes: tr.shippingNotes ?? product.shippingNotes,
    installationNotes: tr.installationNotes ?? product.installationNotes,
    warrantyNotes: tr.warrantyNotes ?? product.warrantyNotes,
    attributes: product.attributes.map((a) => {
      const t = tr.attributes?.[a.name];
      return t ? { ...a, name: t[0], value: t[1] } : a;
    }),
  };
}

export function blogPostTranslated(post: { translations?: unknown }, locale: Locale): boolean {
  if (locale === DEFAULT_LOCALE) return true;
  return !!pick<BlogPostTranslation>(post.translations, locale)?.contentMd?.trim();
}

export function localizeBlogPost<
  P extends {
    title: string;
    excerpt?: string | null;
    contentMd?: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    translations?: unknown;
  },
>(post: P, locale: Locale): P {
  const tr = pick<BlogPostTranslation>(post.translations, locale);
  if (!tr) return post;
  return {
    ...post,
    title: tr.title || post.title,
    excerpt: tr.excerpt ?? post.excerpt,
    ...(post.contentMd !== undefined && { contentMd: tr.contentMd || post.contentMd }),
    seoTitle: tr.seoTitle ?? null,
    seoDescription: tr.seoDescription ?? null,
  };
}
