import { createMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getBlogPosts } from "@/server/queries/blog";
import { BlogCard } from "@/components/blog/blog-card";
import { LOCALES, toLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { blogPostTranslated, localizeBlogPost } from "@/lib/i18n/translations";


export const revalidate = 3600;

type Props = { params: Promise<{ lang: string }> };

async function loadPosts() {
  try {
    return await getBlogPosts();
  } catch {
    return []; // DB unavailable
  }
}

/** The blog index is in a language once at least one post is translated into it. */
function blogLanguages(posts: Awaited<ReturnType<typeof getBlogPosts>>): Locale[] {
  return LOCALES.filter((l) => posts.some((p) => blogPostTranslated(p, l)));
}

export async function generateMetadata({ params }: Props) {
  const locale = toLocale((await params).lang);
  const t = getDictionary(locale).blog;
  return createMetadata({
    title: t.metaTitle,
    description: t.metaDescription,
    path: "/blog",
    locale,
    available: blogLanguages(await loadPosts()),
  });
}

export default async function BlogPage({ params }: Props) {
  const locale = toLocale((await params).lang);
  const t = getDictionary(locale).blog;
  // translated posts first in kk/en
  const all = await loadPosts();
  const posts = [...all.filter((p) => blogPostTranslated(p, locale)), ...all.filter((p) => !blogPostTranslated(p, locale))].map(
    (p) => localizeBlogPost(p, locale)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: t.title }]} currentPath="/blog" locale={locale} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
        {t.title}
      </h1>

      {posts.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            {t.empty}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: typeof posts[number]) => (
            <BlogCard
              key={post.id}
              title={post.title}
              slug={post.slug}
              excerpt={post.excerpt}
              coverImage={post.coverImage}
              publishedAt={post.publishedAt}
              locale={locale}
            />
          ))}
        </div>
      )}
    </div>
  );
}
