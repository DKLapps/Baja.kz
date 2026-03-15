"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { NAV_LINKS, SITE_NAME } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const MODEL_LINKS = [
  { label: "Ford Raptor", href: "/catalog?model=raptor" },
  { label: "Ford Bronco", href: "/catalog?model=bronco" },
  { label: "Toyota Tacoma", href: "/catalog?model=tacoma" },
  { label: "Toyota Tundra", href: "/catalog?model=tundra" },
  { label: "Dodge RAM", href: "/catalog?model=ram" },
  { label: "Chevrolet Silverado", href: "/catalog?model=silverado" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
  }

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Открыть меню"
        className="text-header-foreground hover:bg-white/10"
      >
        <Menu className="size-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b px-4 py-4">
            <SheetTitle className="text-lg font-bold">{SITE_NAME}</SheetTitle>
            <SheetDescription className="sr-only">
              Навигация по сайту
            </SheetDescription>
          </SheetHeader>

          <nav className="flex flex-1 flex-col overflow-y-auto">
            {/* Main nav links */}
            <div className="flex flex-col py-2">
              {NAV_LINKS.map((link: typeof NAV_LINKS[number]) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <Separator />

            {/* Model quick links */}
            <div className="flex flex-col py-2">
              <span className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Популярные модели
              </span>
              {MODEL_LINKS.map((link: typeof MODEL_LINKS[number]) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="px-4 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <Separator />

            {/* WhatsApp button */}
            <div className="p-4">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
              >
                <Phone className="size-4" />
                Написать в WhatsApp
              </a>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
