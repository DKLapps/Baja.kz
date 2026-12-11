import { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./constants";
import { DEFAULT_LOCALE, HREFLANG, LOCALES, OG_LOCALE, localePath, type Locale } from "./i18n/config";
import { getDictionary } from "./i18n/dictionaries";

/**
 * Default share image. A page-level `openGraph` object replaces the parent's
 * entirely, so every page that sets openGraph must pass images explicitly.
 */
export const DEFAULT_OG_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "Baja — тюнинг и запчасти из США для пикапов и внедорожников",
};

/** Absolute URL for a site path ("/catalog" → "https://www.baja.kz/catalog"). */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Strip a trailing brand suffix ("| Baja", "| AutoParts4x4", "- Baja") from a
 * title. The root layout template appends " | Baja", so titles stored in the DB
 * or built in pages must not carry their own brand — otherwise Google sees
 * "… | AutoParts4x4 | Baja".
 */
export function cleanTitle(title: string): string {
  let t = title.trim();
  for (;;) {
    const next = t.replace(/\s*[|\-–—]\s*(AutoParts4x4|Baja)\s*$/i, "").trim();
    if (next === t) return t;
    t = next;
  }
}

/** Trim to a sentence-ish boundary for meta descriptions (~160 chars). */
export function truncateDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}

/**
 * canonical + hreflang for a page in `locale`. `path` is the Russian
 * (unprefixed) path. `available` lists the languages the page's content is
 * really translated into: only those get hreflang links (x-default → ru).
 */
export function localeAlternates(
  path: string,
  locale: Locale = DEFAULT_LOCALE,
  available: readonly Locale[] = LOCALES
): NonNullable<Metadata["alternates"]> {
  const canonical = absoluteUrl(localePath(locale, path));
  if (available.length < 2 || !available.includes(locale)) return { canonical };
  return {
    canonical,
    languages: {
      ...Object.fromEntries(available.map((l) => [HREFLANG[l], absoluteUrl(localePath(l, path))])),
      "x-default": absoluteUrl(localePath(DEFAULT_LOCALE, path)),
    },
  };
}

/** Share image with the alt text in the page language. */
export function defaultOgImage(locale: Locale = DEFAULT_LOCALE) {
  return { ...DEFAULT_OG_IMAGE, alt: getDictionary(locale).meta.ogImageAlt };
}

export function createMetadata({
  title,
  description,
  path,
  ogImage,
  noindex,
  locale = DEFAULT_LOCALE,
  available = LOCALES,
}: {
  title: string;
  description: string;
  /** Russian (unprefixed) path; the locale prefix is added here. */
  path: string;
  ogImage?: string;
  noindex?: boolean;
  locale?: Locale;
  /** Languages this page's content exists in; a page outside it is noindex. */
  available?: readonly Locale[];
}): Metadata {
  const alternates = localeAlternates(path, locale, available);
  const url = alternates.canonical as string;
  const cleaned = cleanTitle(title);
  const hidden = noindex || !available.includes(locale);
  return {
    title: cleaned,
    description,
    alternates,
    robots: hidden ? { index: false, follow: true } : undefined,
    openGraph: {
      title: cleaned,
      description,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      images: ogImage ? [{ url: ogImage }] : [defaultOgImage(locale)],
      type: "website",
    },
  };
}
