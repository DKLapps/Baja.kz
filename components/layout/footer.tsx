import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const modelLinks = [
  { label: "Ford Raptor", href: "/ford-raptor" },
  { label: "Ford Bronco", href: "/ford-bronco" },
  { label: "Toyota Tacoma", href: "/toyota-tacoma" },
  { label: "Toyota 4Runner", href: "/toyota-4runner" },
  { label: "Dodge Ram", href: "/dodge-ram" },
  { label: "Chevrolet Silverado", href: "/chevrolet-silverado" },
  { label: "Cadillac Escalade", href: "/cadillac-escalade" },
] as const;

const categoryLinks = [
  { label: "Подвеска", href: "/catalog?category=suspension" },
  { label: "Автосвет", href: "/catalog?category=lighting" },
  { label: "Аксессуары", href: "/catalog?category=accessories" },
] as const;

const infoLinks = [
  { label: "О нас", href: "/about" },
  { label: "Доставка", href: "/delivery" },
  { label: "Оплата", href: "/payment" },
  { label: "Гарантия", href: "/warranty" },
  { label: "FAQ", href: "/faq" },
  { label: "Контакты", href: "/contacts" },
] as const;

export function Footer() {
  return (
    <footer className="bg-header-bg text-header-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1 — Company */}
          <div className="space-y-4">
            <Link href="/" className="text-lg font-bold tracking-tight">
              {SITE_NAME}
            </Link>
            <p className="text-sm text-header-muted">{SITE_DESCRIPTION}</p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-header-muted transition-colors hover:text-amber-400"
            >
              <MessageCircle className="size-4" />
              WhatsApp
            </a>
          </div>

          {/* Column 2 — Модели */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Модели
            </h3>
            <ul className="space-y-2">
              {modelLinks.map((link: typeof modelLinks[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Категории */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Категории
            </h3>
            <ul className="space-y-2">
              {categoryLinks.map((link: typeof categoryLinks[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Информация */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Информация
            </h3>
            <ul className="space-y-2">
              {infoLinks.map((link: typeof infoLinks[number]) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-header-muted transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-header-muted/20 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-header-muted sm:flex-row">
            <p>&copy; 2026 {SITE_NAME}. Все права защищены.</p>
            <div className="flex gap-4">
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-amber-400"
              >
                Политика конфиденциальности
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-amber-400"
              >
                Условия использования
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
