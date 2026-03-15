import Link from "next/link";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function HeroSection() {
  return (
    <section className="bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-24 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-5xl lg:text-6xl">
            Автодетали из США для пикапов и SUV
          </h1>
          <p className="mt-3 text-sm text-zinc-400 md:mt-6 md:text-lg lg:text-xl">
            Подвеска, свет и аксессуары для Ford, Toyota, Ram, Silverado,
            Escalade. Доставка по Казахстану и СНГ.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:mt-10">
            <Link
              href="/catalog"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-8 text-base font-semibold text-accent-foreground transition-colors hover:bg-accent/90 sm:w-auto"
            >
              Перейти в каталог
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-zinc-700 px-8 text-base font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-900 sm:w-auto"
            >
              Написать в WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
