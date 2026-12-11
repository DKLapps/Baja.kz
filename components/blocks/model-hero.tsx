import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface ModelHeroProps {
  displayName: string;
  brandName: string;
  yearFrom?: number | null;
  yearTo?: number | null;
  firstCategorySlug?: string;
  modelSlug: string;
  locale: Locale;
}

export function ModelHero({
  displayName,
  brandName,
  yearFrom,
  yearTo,
  firstCategorySlug,
  modelSlug,
  locale,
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

  // Every model has a render at /images/models/{slug}.webp
  const imageSrc = `/images/models/${modelSlug}.webp`;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1D1D1D] via-[#252525] to-[#1D1D1D] py-16 text-white md:py-24 lg:py-28">
      {/* Background grid — pure CSS (the old /grid.svg did not exist and
          every model page fired a 404 request for it) */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px]"
      />

      {/* Vehicle image — right side, faded into the background */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[60%] select-none max-md:opacity-25 md:w-[52%] lg:w-[56%]">
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#1D1D1D] via-[#1D1D1D]/60 to-transparent" />
        <Image
          src={imageSrc}
          alt={displayName}
          fill
          className="object-contain object-right-bottom"
          sizes="(max-width: 768px) 60vw, 720px"
          preload
          fetchPriority="high"
        />
      </div>

      <div className="relative z-20 mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
          {brandName}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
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

        <div className="mt-8">
          <Button size="lg" className="gap-2" render={<Link href={ctaHref} />}>
            {getDictionary(locale).modelPage.viewParts}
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
