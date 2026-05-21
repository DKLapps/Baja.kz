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

function fmt(n: number): string {
  return (Math.round(n * 10) / 10).toString().replace(".", ",");
}

export function withMetric(text: string): string {
  if (!text) return text;

  // Inches: number / fraction / range, followed by " ″ in inch inches
  const inches = new RegExp(
    `(${NUM})(?:\\s*[–—-]\\s*(${NUM}))?\\s*(?:"|″|in\\b|inch(?:es)?\\b)`,
    "gi"
  );
  let out = text.replace(inches, (match, v1: string, v2?: string) => {
    const cm1 = parseNum(v1) * 2.54;
    const metric = v2
      ? `${fmt(cm1)}–${fmt(parseNum(v2) * 2.54)} см`
      : `${fmt(cm1)} см`;
    return `${match} (${metric})`;
  });

  // Pounds → kilograms
  out = out.replace(
    new RegExp(`(${NUM})\\s*(?:lbs?|pounds?)\\b`, "gi"),
    (match, v: string) => `${match} (${fmt(parseNum(v) * 0.4536)} кг)`
  );

  // Feet → meters (word form only, to avoid clashing with the inch ' mark)
  out = out.replace(
    new RegExp(`(${NUM})\\s*(?:ft|feet|foot)\\b`, "gi"),
    (match, v: string) => `${match} (${fmt(parseNum(v) * 0.3048)} м)`
  );

  return out;
}
