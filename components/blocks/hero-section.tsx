import { Link } from "@/components/i18n/link";
import { localePath } from "@/lib/i18n/config";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

import { Search, BadgeCheck, Truck, MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const TRUST_ICONS = [BadgeCheck, Truck, MessageCircle];

// Server component: the search is a plain GET form, so the hero ships no JS.
export function HeroSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).hero;
  const TRUST = t.trust.map((label, i) => ({ icon: TRUST_ICONS[i], label }));
  return (
    <section className="relative isolate overflow-hidden bg-background text-foreground">
      {/* Decorative layers */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(to_right,var(--color-foreground)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-foreground)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-12rem] -z-10 size-[34rem] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]"
      />

      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
            {t.badge}
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-6xl">
            {t.titleStart}{" "}
            <span className="text-accent">{t.titleAccent}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:mt-6 md:text-xl">
            {t.subtitle}
          </p>

          <form
            action={localePath(locale, "/catalog")}
            method="get"
            role="search"
            className="mx-auto mt-7 flex max-w-xl items-center gap-2 md:mt-9"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                name="search"
                placeholder={t.searchPlaceholder}
                aria-label={t.searchLabel}
                className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-accent px-7 text-base font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              {t.searchButton}
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/catalog"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card px-8 text-base font-semibold transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              {t.allCatalog}
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card px-8 text-base font-semibold transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              {getDictionary(locale).common.writeWhatsApp}
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {TRUST.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-accent" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
