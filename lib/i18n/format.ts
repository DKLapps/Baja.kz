import { INTL_LOCALE, type Locale } from "./config";

/** "{n} товаров" + { n: 5 } → "5 товаров". */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Plural forms by Intl.PluralRules category; `other` is required. */
export type PluralForms = { one: string; few?: string; many?: string; other: string };

export function plural(locale: Locale, n: number, forms: PluralForms): string {
  const cat = new Intl.PluralRules(INTL_LOCALE[locale]).select(n) as keyof PluralForms;
  return fmt(forms[cat] ?? forms.other, { n });
}

export function formatDate(locale: Locale, date: Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], opts).format(date);
}
