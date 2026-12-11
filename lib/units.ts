/**
 * Append metric equivalents to imperial measurements in free-text spec values.
 *
 * Product data is sourced from US sites, so specs are imperial (inches, lbs).
 * For the Kazakhstan/RU audience we keep the canonical imperial value and add
 * the metric equivalent in parentheses, e.g. `2.5"` → `2.5" (6,4 см)`.
 * Applied at render time only — the stored data is never modified.
 */

const NUM = String.raw`\d+(?:[.,]\d+)?|\d+/\d+`;

function parseNum(s: string): number {
  if (s.includes("/")) {
    const [a, b] = s.split("/").map((x) => parseFloat(x));
    return b ? a / b : a;
  }
  return parseFloat(s.replace(",", "."));
}

import type { Locale } from "./i18n/config";

const UNITS: Record<Locale, { cm: string; kg: string; m: string; comma: boolean }> = {
  ru: { cm: "см", kg: "кг", m: "м", comma: true },
  kk: { cm: "см", kg: "кг", m: "м", comma: true },
  en: { cm: "cm", kg: "kg", m: "m", comma: false },
};

export function withMetric(text: string, locale: Locale = "ru"): string {
  if (!text) return text;
  const u = UNITS[locale];
  const fmt = (n: number): string => {
    const s = (Math.round(n * 10) / 10).toString();
    return u.comma ? s.replace(".", ",") : s;
  };

  // Inches: number / fraction / range, followed by " ″ in inch inches
  const inches = new RegExp(
    `(${NUM})(?:\\s*[–—-]\\s*(${NUM}))?\\s*(?:"|″|in\\b|inch(?:es)?\\b)`,
    "gi"
  );
  let out = text.replace(inches, (match, v1: string, v2?: string) => {
    const cm1 = parseNum(v1) * 2.54;
    const metric = v2
      ? `${fmt(cm1)}–${fmt(parseNum(v2) * 2.54)} ${u.cm}`
      : `${fmt(cm1)} ${u.cm}`;
    return `${match} (${metric})`;
  });

  // Pounds → kilograms
  out = out.replace(
    new RegExp(`(${NUM})\\s*(?:lbs?|pounds?)\\b`, "gi"),
    (match, v: string) => `${match} (${fmt(parseNum(v) * 0.4536)} ${u.kg})`
  );

  // Feet → meters (word form only, to avoid clashing with the inch ' mark)
  out = out.replace(
    new RegExp(`(${NUM})\\s*(?:ft|feet|foot)\\b`, "gi"),
    (match, v: string) => `${match} (${fmt(parseNum(v) * 0.3048)} ${u.m})`
  );

  return out;
}
