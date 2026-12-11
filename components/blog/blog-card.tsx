import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatDate } from "@/lib/i18n/format";
import Image from "next/image";

interface BlogCardProps {
  title: string;
  slug: string;
  excerpt?: string | null;
  coverImage?: string | null;
  publishedAt?: Date | null;
  locale: Locale;
}

export function BlogCard({
  title,
  slug,
  excerpt,
  coverImage,
  publishedAt,
  locale,
}: BlogCardProps) {
  const formattedDate = publishedAt ? formatDate(locale, new Date(publishedAt)) : null;

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md">
      <Link href={`/blog/${slug}`} className="block">
        {/* Cover image */}
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <svg
                className="size-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 md:p-5">
          {formattedDate && (
            <time className="text-xs text-muted-foreground">{formattedDate}</time>
          )}
          <h2 className="mt-1 line-clamp-2 text-lg font-semibold leading-tight group-hover:text-accent">
            {title}
          </h2>
          {excerpt && (
            <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
              {excerpt}
            </p>
          )}
          <span className="mt-3 inline-block text-sm font-medium text-accent">
            {getDictionary(locale).blog.readMore} &rarr;
          </span>
        </div>
      </Link>
    </article>
  );
}
