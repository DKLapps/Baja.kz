import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getBlogPostBySlug, getBlogPosts } from "@/server/queries/blog";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { LOCALES, toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { blogPostTranslated, localizeBlogPost } from "@/lib/i18n/translations";
import { formatDate } from "@/lib/i18n/format";

export const revalidate = 3600;

interface BlogPostPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (params.lang !== "ru") return [];
  try {
    const posts = await getBlogPosts();
    return posts.map((post: typeof posts[number]) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  let raw: Awaited<ReturnType<typeof getBlogPostBySlug>> = null;
  try {
    raw = await getBlogPostBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!raw) notFound();
  const post = localizeBlogPost(raw, locale);

  return createMetadata({
    locale,
    available: LOCALES.filter((l) => blogPostTranslated(raw, l)),
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || "",
    path: `/blog/${post.slug}`,
    ogImage: post.coverImage || undefined,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.blog;
  let raw: Awaited<ReturnType<typeof getBlogPostBySlug>> = null;
  try {
    raw = await getBlogPostBySlug(slug);
  } catch {
    // DB unavailable
  }

  if (!raw) notFound();
  const post = localizeBlogPost(raw, locale);
  const translated = blogPostTranslated(raw, locale);

  const formattedDate = post.publishedAt ? formatDate(locale, new Date(post.publishedAt)) : null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <Breadcrumbs
        currentPath={`/blog/${post.slug}`}
        items={[
          { label: t.title, href: "/blog" },
          { label: post.title },
        ]}
        locale={locale}
      />

      {/* Cover image */}
      {post.coverImage && (
        <div className="relative mb-8 aspect-[2/1] overflow-hidden rounded-xl">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          {post.title}
        </h1>
        <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
          {post.author && <span>{post.author}</span>}
          {post.author && formattedDate && (
            <span className="text-border">&bull;</span>
          )}
          {formattedDate && <time>{formattedDate}</time>}
        </div>
      </header>

      {!translated && <p className="mb-4 text-xs text-muted-foreground">{t.untranslated}</p>}

      {/* Content */}
      <div lang={translated ? undefined : "ru"} className="prose prose-neutral max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {post.contentMd}
        </ReactMarkdown>
      </div>

      {/* CTA */}
      <div className="mt-12 rounded-xl border border-border bg-muted/50 p-6 text-center md:p-8">
        <h2 className="text-xl font-bold">{t.ctaTitle}</h2>
        <p className="mt-2 text-muted-foreground">
          {t.ctaText}
        </p>
        <a
          href={getWhatsAppUrl(dict.common.whatsappGreeting)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
        >
          <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          {dict.common.writeWhatsApp}
        </a>
      </div>
    </article>
  );
}
