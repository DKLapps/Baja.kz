/**
 * Site languages. Russian is the default and lives at the unprefixed URLs
 * (/catalog); the others are under a prefix (/kk/catalog, /en/catalog).
 * Internally every public route sits under app/[lang]/: next.config.ts
 * rewrites unprefixed paths to /ru/… and redirects /ru/… back to them.
 */
export const LOCALES = ["ru", "kk", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ru";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/** `lang` route param → Locale (unknown values fall back to Russian). */
export function toLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** "/catalog" → "/catalog" (ru), "/kk/catalog" (kk); "/" → "/kk". Leaves external URLs and anchors alone. */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const bare = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return bare;
  if (bare === "/") return `/${locale}`;
  return /^\/[?#]/.test(bare) ? `/${locale}${bare.slice(1)}` : `/${locale}${bare}`;
}

/** "/kk/catalog?x=1" → "/catalog?x=1"; "/en" → "/". */
export function stripLocale(path: string): string {
  const m = path.match(/^\/(ru|kk|en)(?=$|[/?#])(.*)$/);
  if (!m) return path;
  const rest = m[2];
  if (!rest || /^[?#]/.test(rest)) return `/${rest}`;
  return rest;
}

/** Locale of a browser pathname ("/kk/…" → kk, anything else → ru). */
export function localeFromPathname(pathname: string): Locale {
  const m = pathname.match(/^\/(kk|en)(?=$|\/)/);
  return m ? (m[1] as Locale) : DEFAULT_LOCALE;
}

/** hreflang codes for <link rel="alternate"> and the sitemap. */
export const HREFLANG: Record<Locale, string> = { ru: "ru", kk: "kk", en: "en" };

/** og:locale */
export const OG_LOCALE: Record<Locale, string> = { ru: "ru_KZ", kk: "kk_KZ", en: "en_US" };

/** Intl locale for numbers and dates. */
export const INTL_LOCALE: Record<Locale, string> = { ru: "ru-RU", kk: "kk-KZ", en: "en-US" };

/** Short label for the language switcher. */
export const LOCALE_LABEL: Record<Locale, string> = { ru: "RU", kk: "KZ", en: "EN" };
export const LOCALE_NAME: Record<Locale, string> = { ru: "Русский", kk: "Қазақша", en: "English" };
