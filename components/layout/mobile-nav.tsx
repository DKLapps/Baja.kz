"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, ChevronRight, ChevronDown, ShoppingBag, Truck, Info, MessageCircle, Search } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const MODEL_LINKS = [
  { label: "Ford Raptor", href: "/catalog?model=ford-raptor" },
  { label: "Ford Bronco", href: "/catalog?model=ford-bronco" },
  { label: "Toyota Tacoma", href: "/catalog?model=toyota-tacoma" },
  { label: "Toyota 4Runner", href: "/catalog?model=toyota-4runner" },
  { label: "Dodge Ram", href: "/catalog?model=dodge-ram" },
  { label: "Chevrolet Silverado", href: "/catalog?model=chevrolet-silverado" },
  { label: "Cadillac Escalade", href: "/catalog?model=cadillac-escalade" },
];

const NAV_ICONS: Record<string, React.ReactNode> = {
  "/catalog": <ShoppingBag className="size-5" />,
  "/about": <Info className="size-5" />,
  "/delivery": <Truck className="size-5" />,
  "/contacts": <MessageCircle className="size-5" />,
};

type NavCategory = {
  slug: string;
  name: string;
  subcategories: { slug: string; name: string }[];
};

export function MobileNav({ categories = [] }: { categories?: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();

  // Close on route change — adjust state during render, not in an effect
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        aria-label="Открыть меню"
        className="flex size-10 items-center justify-center rounded-lg text-header-foreground transition-colors hover:bg-white/10"
      >
        <Menu className="size-5" />
      </button>

      {/* Fullscreen overlay */}
      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background text-foreground">
          {/* Header */}
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <Image
              src="/images/logo.svg"
              alt="Baja"
              width={90}
              height={34}
              className="h-7 w-auto"
            />
            <button
              onClick={() => setOpen(false)}
              aria-label="Закрыть меню"
              className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-muted"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Scrollable content */}
          <nav className="flex-1 overflow-y-auto overscroll-contain">
            {/* Search */}
            <div className="px-4 pt-3 pb-1">
              <form action="/catalog" className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="search"
                  placeholder="Поиск запчастей..."
                  className="h-11 w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </form>
            </div>

            {/* Main navigation */}
            <div className="px-2 pt-2">
              {NAV_LINKS.map((link: typeof NAV_LINKS[number]) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-4 rounded-xl px-4 py-3.5 text-base font-medium transition-colors hover:bg-muted active:bg-muted"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    {NAV_ICONS[link.href] || <ShoppingBag className="size-5" />}
                  </span>
                  <span className="flex-1">{link.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              ))}
            </div>

            {/* Divider */}
            <div className="mx-4 my-3 border-t border-border" />

            {/* Categories with subcategories */}
            {categories.length > 0 && (
              <div className="px-2">
                <h3 className="mb-1 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Категории
                </h3>
                {categories.map((cat) => {
                  const isOpen = expanded === cat.slug;
                  return (
                    <div key={cat.slug}>
                      <div className="flex items-center">
                        <Link
                          href={`/catalog?category=${cat.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex-1 rounded-xl px-4 py-3 text-base font-medium transition-colors hover:bg-muted active:bg-muted"
                        >
                          {cat.name}
                        </Link>
                        {cat.subcategories.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setExpanded(isOpen ? null : cat.slug)}
                            aria-expanded={isOpen}
                            aria-label={isOpen ? "Свернуть" : "Развернуть"}
                            className="flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
                          >
                            <ChevronDown
                              className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                            />
                          </button>
                        )}
                      </div>
                      {isOpen && cat.subcategories.length > 0 && (
                        <ul className="mb-1 ml-5 space-y-0.5 border-l border-border pl-3">
                          {cat.subcategories.map((sub) => (
                            <li key={sub.slug}>
                              <Link
                                href={`/catalog?category=${cat.slug}&subcategory=${sub.slug}`}
                                onClick={() => setOpen(false)}
                                className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Divider */}
            <div className="mx-4 my-3 border-t border-border" />

            {/* Popular models */}
            <div className="px-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Популярные модели
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {MODEL_LINKS.map((link: typeof MODEL_LINKS[number]) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-xl border border-border px-3 py-3 text-sm font-medium transition-colors hover:bg-muted active:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="mx-4 my-3 border-t border-border" />
          </nav>

          {/* Sticky bottom CTA */}
          <div className="border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-accent py-4 text-base font-semibold text-accent-foreground transition-colors hover:bg-accent/90 active:bg-accent/80"
            >
              <Phone className="size-5" />
              Написать в WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
