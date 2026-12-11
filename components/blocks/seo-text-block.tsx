import type { Locale } from "@/lib/i18n/config";
import { HOME_SEO_TEXT } from "@/lib/content/home";

export function SeoTextBlock({ locale }: { locale: Locale }) {
  return (
    <section className="border-t border-border py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mx-auto max-w-3xl space-y-4 text-sm leading-relaxed text-muted-foreground">
          {HOME_SEO_TEXT[locale].map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
