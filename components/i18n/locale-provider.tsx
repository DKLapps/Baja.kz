"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/ru";

type I18n = {
  locale: Locale;
  t: Dictionary;
  /** Site path in the current language: "/catalog" → "/kk/catalog". */
  href: (path: string) => string;
};

const I18nContext = createContext<I18n | null>(null);

/** Gives client components the page language and the UI dictionary (set in app/[lang]/layout.tsx). */
export function LocaleProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ locale, t: dict, href: (path: string) => localePath(locale, path) }),
    [locale, dict]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LocaleProvider>");
  return ctx;
}

/** Locale without requiring a provider (falls back to Russian). */
export function useLocale(): Locale {
  return useContext(I18nContext)?.locale ?? DEFAULT_LOCALE;
}
