import Link from "next/link";
import Image from "next/image";
import { Phone } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { MobileNav } from "./mobile-nav";
import { MobileBackButton } from "./mobile-back-button";

export function Header() {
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

        {/* Desktop nav */}
        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {NAV_LINKS.map((link: typeof NAV_LINKS[number]) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-header-muted transition-colors hover:text-header-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right slot */}
        <div className="flex items-center gap-2">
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

          {/* Mobile hamburger */}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
