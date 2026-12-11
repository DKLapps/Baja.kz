"use client";

import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABEL, LOCALE_NAME, localePath, stripLocale } from "@/lib/i18n/config";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

/**
 * RU / KZ / EN links to the same page in another language. Plain <a> with a
 * full reload: each language has its own root layout (<html lang>). The query
 * string (catalog filters) is carried over on click.
 */
export function LanguageSwitcher({ className, variant = "header" }: { className?: string; variant?: "header" | "menu" }) {
  const { locale, t } = useI18n();
  const path = stripLocale(usePathname() || "/");

  return (
    <nav aria-label={t.header.language} className={cn(variant === "header" ? "hidden items-center md:flex" : "flex gap-2", className)}>
      {LOCALES.map((l) => {
        const href = localePath(l, path);
        const active = l === locale;
        return (
          <a
            key={l}
            href={href}
            hrefLang={l}
            lang={l}
            title={LOCALE_NAME[l]}
            aria-current={active ? "true" : undefined}
            onClick={(e) => {
              if (active) return;
              e.preventDefault();
              window.location.assign(href + window.location.search);
            }}
            className={cn(
              "rounded-md text-xs font-semibold transition-colors",
              variant === "header"
                ? cn("px-1.5 py-1", active ? "text-header-foreground" : "text-header-muted hover:text-header-foreground")
                : cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-center text-sm",
                    active ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:bg-muted"
                  )
            )}
          >
            {variant === "menu" ? LOCALE_NAME[l] : LOCALE_LABEL[l]}
          </a>
        );
      })}
    </nav>
  );
}
