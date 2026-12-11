import { Link } from "@/components/i18n/link";
import Image from "next/image";
import { Phone, Search } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { getCachedCategories } from "@/server/queries/categories";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import { MobileBackButton } from "./mobile-back-button";
import { LanguageSwitcher } from "./language-switcher";
import { type Locale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName, subcategoryName } from "@/lib/i18n/names";

export async function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  let categories: { slug: string; name: string; subcategories: { slug: string; name: string }[] }[] = [];
  try {
    const data = await getCachedCategories();
    categories = data.map((c) => ({
      slug: c.slug,
      name: categoryName(locale, c.slug, c.name),
      subcategories: c.subcategories.map((s) => ({ slug: s.slug, name: subcategoryName(locale, s.slug, s.name) })),
    }));
  } catch {
    // DB unavailable — render nav without mega-menu
  }

  return (
    <header className="sticky top-0 z-50 bg-header-bg text-header-foreground">
      <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:h-16 md:px-6">
        {/* Mobile layout: back | logo (centered) | hamburger */}
        {/* Left slot — back button on mobile, logo on desktop */}
        <div className="flex items-center md:flex-none">
          {/* Mobile: back button */}
          <MobileBackButton />

          {/* Desktop: logo on the left */}
          <Link href="/" className="hidden items-center md:flex">
            <Image
              src="/images/logo.svg"
              alt="Baja"
              width={100}
              height={37}
              className="h-9 w-auto"
              priority
            />
          </Link>
        </div>

        {/* Mobile: centered logo */}
        <div className="flex flex-1 items-center justify-center md:hidden">
          <Link href="/">
            <Image
              src="/images/logo.svg"
              alt="Baja"
              width={100}
              height={37}
              className="h-8 w-auto"
              priority
            />
          </Link>
        </div>

        {/* Desktop nav with catalog mega-menu */}
        <MainNav categories={categories} />

        {/* Right slot */}
        <div className="flex items-center gap-2">
          {/* Global search — desktop */}
          <form action={localePath(locale, "/catalog")} className="relative hidden lg:block" role="search">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-header-muted" />
            <input
              type="text"
              name="search"
              placeholder={t.header.searchPlaceholder}
              aria-label={t.header.searchLabel}
              className="h-9 w-56 rounded-lg border border-white/15 bg-white/10 pl-9 pr-3 text-sm text-header-foreground outline-none transition-colors placeholder:text-header-muted focus:border-white/30 focus:bg-white/15"
            />
          </form>

          {/* WhatsApp CTA — desktop */}
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 md:inline-flex"
          >
            <Phone className="size-4" />
            WhatsApp
          </a>

          <LanguageSwitcher />

          {/* Mobile hamburger */}
          <MobileNav categories={categories} whatsappUrl={getWhatsAppUrl()} />
        </div>
      </div>
    </header>
  );
}
