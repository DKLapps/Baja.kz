"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localePath } from "@/lib/i18n/config";
import { useLocale } from "./locale-provider";

/**
 * next/link that keeps the visitor in their language: a site path ("/catalog")
 * gets the current locale prefix ("/kk/catalog"). External URLs, anchors and
 * object hrefs pass through. Pass `locale` to link to another language.
 */
export function Link({
  href,
  locale,
  ...props
}: Omit<ComponentProps<typeof NextLink>, "locale"> & { locale?: import("@/lib/i18n/config").Locale }) {
  const current = useLocale();
  const target = typeof href === "string" ? localePath(locale ?? current, href) : href;
  return <NextLink href={target} {...props} />;
}

export default Link;
