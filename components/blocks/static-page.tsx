import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/i18n/config";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

/** Text of an info page (delivery, payment, terms…) in one language; lib/content/pages/*.ts */
export type StaticPageContent = {
  metaTitle: string;
  metaDescription: string;
  /** Breadcrumb label; defaults to the title */
  breadcrumb?: string;
  title: string;
  /** Markdown body, rendered in the prose block */
  body: string;
  faqTitle?: string;
  faq?: { question: string; answer: string }[];
};

export function staticPageMetadata(content: StaticPageContent, path: string, locale: Locale): Metadata {
  return createMetadata({ title: content.metaTitle, description: content.metaDescription, path, locale });
}

export function StaticPage({
  content,
  path,
  locale,
  children,
}: {
  content: StaticPageContent;
  path: string;
  locale: Locale;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: content.breadcrumb ?? content.title }]} currentPath={path} locale={locale} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">{content.title}</h1>

      <div className="prose prose-neutral max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content.body}</ReactMarkdown>
      </div>

      {content.faq && content.faq.length > 0 && (
        <section className="mt-12">
          {content.faqTitle && <h2 className="mb-6 text-2xl font-bold tracking-tight">{content.faqTitle}</h2>}
          <div className="space-y-3">
            {content.faq.map((item) => (
              <details key={item.question} className="group rounded-xl border border-border bg-card">
                <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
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
                <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {children}
    </div>
  );
}
