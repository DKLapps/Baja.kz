import { SITE_NAME, SITE_URL, WHATSAPP_PHONE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/metadata";
import { DEFAULT_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

const IN_LANGUAGE: Record<Locale, string> = { ru: "ru-KZ", kk: "kk-KZ", en: "en" };

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  // Escape "<" so scraped/admin text can never close the <script> tag early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

/**
 * schema.org Product. Returns null for products without a public price:
 * Google treats a Product without offers/review/aggregateRating as invalid,
 * so "price on request" items get only breadcrumbs.
 */
export function createProductJsonLd(product: {
  name: string;
  slug: string;
  description?: string | null;
  sku?: string | null;
  brandName?: string | null;
  categoryName?: string | null;
  images: string[];
  priceType: string;
  price?: number | null;
  currency?: string | null;
  status: string;
}, locale: Locale = DEFAULT_LOCALE) {
  if (product.priceType !== "fixed" || product.price == null || product.price <= 0) {
    return null;
  }
  const url = absoluteUrl(localePath(locale, `/product/${product.slug}`));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url,
    ...(product.images.length > 0 && { image: product.images }),
    ...(product.description && { description: product.description }),
    ...(product.sku && { sku: product.sku, mpn: product.sku }),
    ...(product.brandName && { brand: { "@type": "Brand", name: product.brandName } }),
    ...(product.categoryName && { category: product.categoryName }),
    offers: {
      "@type": "Offer",
      url,
      price: product.price.toFixed(2),
      priceCurrency: product.currency || "USD",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.status === "in_stock"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };
}

export function createFaqJsonLd(
  items: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item: { question: string; answer: string }) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/** Items are root-relative paths; the last one is the current page. */
export function createBreadcrumbJsonLd(
  items: { name: string; path: string }[],
  locale: Locale = DEFAULT_LOCALE
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}

export function createOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/images/logo.svg"),
    email: "info@baja.kz",
    areaServed: { "@type": "Country", name: "Kazakhstan" },
    ...(WHATSAPP_PHONE && {
      contactPoint: {
        "@type": "ContactPoint",
        telephone: `+${WHATSAPP_PHONE}`,
        contactType: "sales",
        areaServed: "KZ",
        availableLanguage: ["Russian", "Kazakh", "English"],
      },
    }),
  };
}

export function createWebSiteJsonLd(locale: Locale = DEFAULT_LOCALE) {
  const home = absoluteUrl(localePath(locale, "/"));
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: home,
    description: getDictionary(locale).meta.siteDescription,
    inLanguage: IN_LANGUAGE[locale],
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl(localePath(locale, "/catalog"))}?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function createItemListJsonLd(
  items: { name: string; path: string }[],
  locale: Locale = DEFAULT_LOCALE
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}
