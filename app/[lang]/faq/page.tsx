import { createMetadata } from "@/lib/metadata";
import { toLocale } from "@/lib/i18n/config";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd, createFaqJsonLd } from "@/components/seo/json-ld";
import { FAQ_PAGE } from "@/lib/content/pages/faq";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = toLocale((await params).lang);
  const c = FAQ_PAGE[locale];
  return createMetadata({ title: c.metaTitle, description: c.metaDescription, path: "/faq", locale });
}

export default async function FaqPage({ params }: Props) {
  const locale = toLocale((await params).lang);
  const { title, items } = FAQ_PAGE[locale];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <JsonLd data={createFaqJsonLd(items)} />
      <Breadcrumbs items={[{ label: "FAQ" }]} currentPath="/faq" locale={locale} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>

      <div className="space-y-3">
        {items.map((item) => (
          <details key={item.question} className="group rounded-xl border border-border bg-card">
            <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
              {item.question}
              <svg
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </summary>
            <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
