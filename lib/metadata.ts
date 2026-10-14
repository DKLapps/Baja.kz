import { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./constants";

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

export function createMetadata({
  title,
  description,
  path,
  ogImage,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const cleaned = cleanTitle(title);
  return {
    title: cleaned,
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: cleaned,
      description,
      url,
      siteName: SITE_NAME,
      locale: "ru_KZ",
      images: ogImage ? [{ url: ogImage }] : [DEFAULT_OG_IMAGE],
      type: "website",
    },
  };
}
