import { Link } from "@/components/i18n/link";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName } from "@/lib/i18n/names";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { FooterSection } from "./footer-section";

const modelLinks = [
  { label: "Ford Raptor", href: "/ford-raptor" },
  { label: "Ford Bronco", href: "/ford-bronco" },
  { label: "Toyota Tacoma", href: "/toyota-tacoma" },
  { label: "Toyota 4Runner", href: "/toyota-4runner" },
  { label: "Dodge Ram", href: "/dodge-ram" },
  { label: "Chevrolet Silverado", href: "/chevrolet-silverado" },
  { label: "Cadillac Escalade", href: "/cadillac-escalade" },
] as const;

const categoryLinksRu = [
  { slug: "suspension", label: "Подвеска" },
  { slug: "lighting", label: "Автосвет" },
  { slug: "recovery", label: "Эвакуация" },
  { slug: "expedition", label: "Экспедиция" },
  { slug: "accessories", label: "Аксессуары" },
] as const;

const infoKeys = ["about", "delivery", "payment", "warranty", "faq", "blog", "contacts"] as const;

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const categoryLinks = categoryLinksRu.map((c) => ({ label: categoryName(locale, c.slug, c.label), href: `/catalog?category=${c.slug}` }));
  const infoLinks = infoKeys.map((key) => ({ label: t.nav[key], href: `/${key}` }));
  return (
    <footer className="bg-header-bg text-header-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 md:px-6">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
          {/* Column 1 — Company */}
          <div className="space-y-4 pb-4 sm:pb-0">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo.svg"
                alt="Baja"
                width={100}
                height={37}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm text-header-muted">{t.meta.siteDescription}</p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-header-muted transition-colors hover:text-accent"
            >
              <MessageCircle className="size-4" />
              WhatsApp
            </a>
          </div>

          {/* Column 2 — Модели */}
          <FooterSection title={t.footer.models}>
            <ul className="space-y-2">
              {modelLinks.map((link: typeof modelLinks[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>

          {/* Column 3 — Категории */}
          <FooterSection title={t.footer.categories}>
            <ul className="space-y-2">
              {categoryLinks.map((link: (typeof categoryLinks)[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>

          {/* Column 4 — Информация */}
          <FooterSection title={t.footer.info}>
            <ul className="space-y-2">
              {infoLinks.map((link: (typeof infoLinks)[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 border-t border-header-muted/20 pt-6 sm:mt-12">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-header-muted sm:flex-row">
            <p>&copy; {new Date().getFullYear()} Baja. {t.footer.rights}</p>
            <div className="flex gap-4">
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-accent"
              >
                {t.nav.privacy}
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-accent"
              >
                {t.nav.terms}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
