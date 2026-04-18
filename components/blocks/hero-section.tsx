"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function HeroSection() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/catalog?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/catalog");
    }
  }

  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-24 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-5xl lg:text-6xl">
            Автодетали из США для пикапов и SUV
          </h1>
          <p className="mt-3 text-sm text-muted-foreground md:mt-6 md:text-lg lg:text-xl">
            Подвеска, свет и аксессуары для Ford, Toyota, Ram, Silverado,
            Escalade. Доставка по Казахстану и СНГ.
          </p>
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 flex max-w-xl items-center gap-2 md:mt-10"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по каталогу: амортизатор, свет, бампер..."
                className="h-12 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-accent px-6 text-base font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Найти
            </button>
          </form>
          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:mt-6">
            <Link
              href="/catalog"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border px-8 text-base font-semibold text-foreground transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              Весь каталог
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border px-8 text-base font-semibold text-foreground transition-colors hover:border-accent/50 hover:bg-muted sm:w-auto"
            >
              Написать в WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
