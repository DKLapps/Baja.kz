import { JsonLd, createFaqJsonLd } from "@/components/seo/json-ld";

type Faq = { question: string; answer: string };

/**
 * SEO copy block for landing pages (model, brand, category): heading,
 * paragraphs, optional feature list and FAQ with FAQPage JSON-LD.
 * Copy lives in lib/*-content.ts so it ships with the code.
 */
export function LandingContent({
  title,
  paragraphs,
  items,
  itemsTitle,
  faq,
  faqTitle = "Частые вопросы",
}: {
  title: string;
  paragraphs: string[];
  items?: { title: string; text: string }[];
  itemsTitle?: string;
  faq?: Faq[];
  faqTitle?: string;
}) {
  return (
    <section className="border-t border-border py-12 md:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
          <div className="mt-5 max-w-3xl space-y-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {items && items.length > 0 && (
            <div className="mt-8">
              {itemsTitle && <h3 className="text-lg font-semibold">{itemsTitle}</h3>}
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <div key={item.title} className="rounded-xl border border-border bg-card p-4">
                    <dt className="text-sm font-semibold">{item.title}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {faq && faq.length > 0 && (
          <div className="min-w-0">
            <JsonLd data={createFaqJsonLd(faq)} />
            <h3 className="text-lg font-semibold">{faqTitle}</h3>
            <div className="mt-4 space-y-3">
              {faq.map((item) => (
                <details key={item.question} className="group rounded-xl border border-border bg-card">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <svg
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                  </summary>
                  <div className="border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
