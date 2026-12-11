import type { Locale } from "../config";
import { ru, type Dictionary } from "./ru";
import { kk } from "./kk";
import { en } from "./en";

const DICTIONARIES: Record<Locale, Dictionary> = { ru, kk, en };

/** UI strings of a language. Server components call this; client components use useI18n(). */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export type { Dictionary };
