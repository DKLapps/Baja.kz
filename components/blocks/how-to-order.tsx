import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function HowToOrder({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).howToOrder;
  const STEPS = t.steps.map((step, i) => ({ ...step, number: i + 1 }));
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          {t.title}
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-6">
          {STEPS.map((step: (typeof STEPS)[number]) => (
            <div
              key={step.number}
              className="relative rounded-xl border border-border bg-card p-6"
            >
              <span className="mb-4 flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground">
                {step.number}
              </span>
              <h3 className="text-base font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
