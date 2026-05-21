"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, BadgeCheck, Truck, MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const TRUST = [
  { icon: BadgeCheck, label: "Оригинальные бренды" },
  { icon: Truck, label: "Доставка по Казахстану и СНГ" },
  { icon: MessageCircle, label: "Бесплатный подбор" },
];

export function HeroSection() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/catalog?search=${encodeURIComponent(trimmed)}` : "/catalog");
  }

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
            Внедорожные запчасти из США
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-6xl">
            Тюнинг и запчасти для{" "}
            <span className="text-accent">пикапов и SUV</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:mt-6 md:text-xl">
            Подвеска, свет и аксессуары для Ford, Toyota, Ram, Silverado и
            Escalade. Подберём и доставим из США прямо к вам.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-7 flex max-w-xl items-center gap-2 md:mt-9"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Амортизатор, фары, лебёдка..."
                aria-label="Поиск по каталогу"
                className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-accent px-7 text-base font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Найти
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/catalog"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card px-8 text-base font-semibold transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              Весь каталог
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card px-8 text-base font-semibold transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              Написать в WhatsApp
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
