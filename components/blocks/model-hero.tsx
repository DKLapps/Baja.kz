import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ModelHeroProps {
  displayName: string;
  brandName: string;
  yearFrom?: number | null;
  yearTo?: number | null;
  shortDescription?: string | null;
  firstCategorySlug?: string;
  modelSlug: string;
}

export function ModelHero({
  displayName,
  brandName,
  yearFrom,
  yearTo,
  shortDescription,
  firstCategorySlug,
  modelSlug,
}: ModelHeroProps) {
  const yearRange =
    yearFrom && yearTo
      ? `${yearFrom}–${yearTo}`
      : yearFrom
        ? `${yearFrom}+`
        : null;

  const ctaHref = firstCategorySlug
    ? `/${modelSlug}/${firstCategorySlug}`
    : "#categories";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16 text-white md:py-24">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-slate-400">
          {brandName}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">
          {displayName}
        </h1>

        {yearRange && (
          <Badge
            variant="secondary"
            className="mt-4 bg-white/10 text-sm text-white hover:bg-white/20"
          >
            {yearRange}
          </Badge>
        )}

        {shortDescription && (
          <p className="mt-4 max-w-xl text-base text-slate-300 md:text-lg">
            {shortDescription}
          </p>
        )}

        <div className="mt-8">
          <Button size="lg" className="gap-2" render={<Link href={ctaHref} />}>
              Смотреть детали
              <svg
                className="size-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"
                />
              </svg>
          </Button>
        </div>
      </div>
    </section>
  );
}
