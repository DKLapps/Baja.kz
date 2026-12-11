"use client";

import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/locale-provider";
import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";

type NavCategory = {
  slug: string;
  name: string;
  subcategories: { slug: string; name: string }[];
};

export function MainNav({ categories }: { categories: NavCategory[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
      {NAV_LINKS.map((link) => {
        if (link.href === "/catalog" && categories.length > 0) {
          return (
            <div
              key={link.href}
              className="relative"
              onMouseEnter={openMenu}
              onMouseLeave={scheduleClose}
            >
              <Link
                href="/catalog"
                aria-expanded={open}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-header-muted transition-colors hover:text-header-foreground"
              >
                {t.nav[link.key]}
                <ChevronDown
                  className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </Link>

              {open && (
                <div className="fixed inset-x-0 top-14 z-50 md:top-16">
                  <div
                    className="mx-auto max-w-7xl px-4 md:px-6"
                    onMouseEnter={openMenu}
                    onMouseLeave={scheduleClose}
                  >
                    <div className="rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-2xl">
                      <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                        {categories.map((cat) => (
                          <div key={cat.slug}>
                            <Link
                              href={`/catalog?category=${cat.slug}`}
                              onClick={() => setOpen(false)}
                              className="block text-sm font-semibold text-foreground transition-colors hover:text-accent"
                            >
                              {cat.name}
                            </Link>
                            {cat.subcategories.length > 0 && (
                              <ul className="mt-2 space-y-1.5">
                                {cat.subcategories.map((sub) => (
                                  <li key={sub.slug}>
                                    <Link
                                      href={`/catalog?category=${cat.slug}&subcategory=${sub.slug}`}
                                      onClick={() => setOpen(false)}
                                      className="block text-sm text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                      {sub.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        }

        return (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-lg px-3 py-2 text-sm font-medium text-header-muted transition-colors hover:text-header-foreground"
          >
            {t.nav[link.key]}
          </Link>
        );
      })}
    </nav>
  );
}
