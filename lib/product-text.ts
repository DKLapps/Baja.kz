import { cleanTitle, truncateDescription } from "./metadata";
import { DEFAULT_LOCALE, type Locale } from "./i18n/config";
import { getDictionary } from "./i18n/dictionaries";
import { fmt } from "./i18n/format";

type Fitment = {
  model: { displayName: string };
  yearFrom: number | null;
  yearTo: number | null;
};

export function formatYearRange(yearFrom: number | null, yearTo: number | null): string {
  if (!yearFrom) return "";
  return yearTo ? `${yearFrom}–${yearTo}` : `${yearFrom}+`;
}

type Attribute = { name: string; value: string };

/**
 * Attribute with the sheet's vehicle text for suspension parts
 * ("Chevrolet / GMC Silverado / Sierra 1500 2007–2018"), written by the
 * import and scripts/sync-vehicle-attribute.ts.
 */
export const VEHICLE_ATTRIBUTE = "Автомобиль";

/**
 * Human heading for a product. The sheet names many suspension parts
 * generically ("2.5 Front Coilover" × 15 vehicles), which produced identical
 * H1s and titles — Google then folded them into one page as duplicates.
 * Append the vehicle: the sheet's own text when the product has it (it also
 * covers vehicles without a model page, such as Hilux or Silverado, and
 * generations like "2009–2018 / 2019+ Classic"), otherwise the one model the
 * product fits: "2.5 Front Coilover для Ford F-150 2021+".
 */
export function productHeading(
  product: {
    name: string;
    compatibilities: Fitment[];
    attributes?: Attribute[];
  },
  locale: Locale = DEFAULT_LOCALE
): string {
  const t = getDictionary(locale).productText;
  // attributes must be the Russian ones (VEHICLE_ATTRIBUTE is their name)
  const vehicle = product.attributes?.find((a) => a.name === VEHICLE_ATTRIBUTE)?.value;
  if (vehicle) return fmt(t.headingFor, { name: product.name, vehicle });
  const fits = product.compatibilities;
  if (fits.length !== 1) return product.name;
  const fit = fits[0];
  const model = fit.model.displayName;
  if (product.name.toLowerCase().includes(model.toLowerCase())) return product.name;
  const years = formatYearRange(fit.yearFrom, fit.yearTo);
  return fmt(t.headingFor, { name: product.name, vehicle: `${model}${years ? ` ${years}` : ""}` });
}

// Titles/descriptions the old import script generated for every product — not
// written by a human, so we build better ones instead of reusing them.
/** Exactly what scripts/seed-from-sheet.ts used to store (cut at 70 chars). */
export function isAutoSeoTitle(name: string, seoTitle: string): boolean {
  return seoTitle === `${name} купить в Казахстане | AutoParts4x4`.slice(0, 70);
}
export function isAutoSeoDescription(name: string, seoDescription: string): boolean {
  return (
    seoDescription ===
    `${name} — доставка по Казахстану. Оригинальные запчасти для внедорожников из США.`.slice(0, 160)
  );
}

export function productSeoTitle(
  product: {
    name: string;
    seoTitle: string | null;
    productBrand: { name: string } | null;
    compatibilities: Fitment[];
    attributes?: Attribute[];
  },
  locale: Locale = DEFAULT_LOCALE,
  /** Heading built from the Russian record (see productHeading) */
  heading = productHeading(product, locale)
): string {
  if (product.seoTitle && !isAutoSeoTitle(product.name, product.seoTitle)) {
    return cleanTitle(product.seoTitle);
  }
  const brand = product.productBrand?.name;
  const base =
    brand && !heading.toLowerCase().startsWith(brand.toLowerCase())
      ? `${brand} ${heading}`
      : heading;
  const withCta = fmt(getDictionary(locale).productText.buyCta, { base });
  return withCta.length <= 70 ? withCta : base;
}

export function productSeoDescription(
  product: {
    name: string;
    seoDescription: string | null;
    shortDescription: string | null;
    priceType: string;
    price: unknown;
    productBrand: { name: string } | null;
    category: { name: string };
    compatibilities: Fitment[];
    attributes?: Attribute[];
  },
  locale: Locale = DEFAULT_LOCALE,
  heading = productHeading(product, locale)
): string {
  if (product.seoDescription && !isAutoSeoDescription(product.name, product.seoDescription)) {
    return truncateDescription(product.seoDescription);
  }
  const t = getDictionary(locale).productText;
  const brand = product.productBrand?.name;
  const lead = `${brand ? `${brand} ` : ""}${heading}`;
  const price =
    product.priceType === "fixed" && Number(product.price) > 0
      ? fmt(t.price, { price: Math.round(Number(product.price)) })
      : t.priceOnRequest;
  const parts = [
    fmt(t.lead, { lead, cat: product.category.name.toLowerCase() }),
    price,
    t.deliveryNote,
  ];
  return truncateDescription(parts.join(" "));
}

/** Split plain-text description into paragraphs for safe rendering. */
export function descriptionParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
