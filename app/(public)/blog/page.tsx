import { createMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getBlogPosts } from "@/server/queries/blog";
import { BlogCard } from "@/components/blog/blog-card";

export const revalidate = 3600;

export const metadata = createMetadata({
  title: "Блог Baja — статьи о запчастях для пикапов и SUV",
  description:
    "Полезные статьи, обзоры и гиды по автозапчастям для пикапов и внедорожников. Советы по выбору подвески, оптики, аксессуаров и тюнинга.",
  path: "/blog",
});

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof getBlogPosts>> = [];
  try {
    posts = await getBlogPosts();
  } catch {
    // DB unavailable
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: "Блог" }]} currentPath="/blog" />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
        Блог
      </h1>

      {posts.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            Пока нет опубликованных статей. Загляните позже!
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
