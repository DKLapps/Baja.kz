import { cleanTitle, truncateDescription } from "./metadata";

type Fitment = {
  model: { displayName: string };
  yearFrom: number | null;
  yearTo: number | null;
};

export function formatYearRange(yearFrom: number | null, yearTo: number | null): string {
  if (!yearFrom) return "";
  return yearTo ? `${yearFrom}–${yearTo}` : `${yearFrom}+`;
}

/**
 * Human heading for a product. The sheet names many suspension parts
 * generically ("2.5 Front Coilover" × 15 vehicles), which produced identical
 * H1s and titles. When a product fits exactly one model and its name does not
 * mention it, append the vehicle: "2.5 Front Coilover для Ford F-150 2021+".
 */
export function productHeading(product: { name: string; compatibilities: Fitment[] }): string {
  const fits = product.compatibilities;
  if (fits.length !== 1) return product.name;
  const fit = fits[0];
  const model = fit.model.displayName;
  if (product.name.toLowerCase().includes(model.toLowerCase())) return product.name;
  const years = formatYearRange(fit.yearFrom, fit.yearTo);
  return `${product.name} для ${model}${years ? ` ${years}` : ""}`;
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

export function productSeoTitle(product: {
  name: string;
  seoTitle: string | null;
  productBrand: { name: string } | null;
  compatibilities: Fitment[];
}): string {
  if (product.seoTitle && !isAutoSeoTitle(product.name, product.seoTitle)) {
    return cleanTitle(product.seoTitle);
  }
  const brand = product.productBrand?.name;
  const heading = productHeading(product);
  const base =
    brand && !heading.toLowerCase().startsWith(brand.toLowerCase())
      ? `${brand} ${heading}`
      : heading;
  const withCta = `${base} — купить в Казахстане`;
  return withCta.length <= 70 ? withCta : base;
}

export function productSeoDescription(product: {
  name: string;
  seoDescription: string | null;
  shortDescription: string | null;
  priceType: string;
  price: unknown;
  productBrand: { name: string } | null;
  category: { name: string };
  compatibilities: Fitment[];
}): string {
  if (product.seoDescription && !isAutoSeoDescription(product.name, product.seoDescription)) {
    return truncateDescription(product.seoDescription);
  }
  const brand = product.productBrand?.name;
  const heading = productHeading(product);
  const lead = `${brand ? `${brand} ` : ""}${heading}`;
  const price =
    product.priceType === "fixed" && Number(product.price) > 0
      ? `Цена ${Math.round(Number(product.price))} $.`
      : "Цена по запросу.";
  const parts = [
    `${lead} — ${product.category.name.toLowerCase()} из США.`,
    price,
    "Доставка по Казахстану, подбор и проверка совместимости в WhatsApp.",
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
