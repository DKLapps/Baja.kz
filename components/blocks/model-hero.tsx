import Image from "next/image";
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

const MODEL_IMAGES: Record<string, string> = {
  "toyota-4runner": "/images/models/toyota-4runner.png",
  "ford-raptor": "/images/models/ford-raptor.png",
  "ford-bronco": "/images/models/ford-bronco.png",
  "toyota-tacoma": "/images/models/toyota-tacoma.png",
  "dodge-ram": "/images/models/dodge-ram.png",
  "chevrolet-silverado": "/images/models/chevrolet-silverado.png",
  "cadillac-escalade": "/images/models/cadillac-escalade.png",
};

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

  const imageSrc = MODEL_IMAGES[modelSlug];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1D1D1D] via-[#252525] to-[#1D1D1D] py-16 text-white md:py-24 lg:py-28">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />

      {/* Vehicle image — right side, faded into background */}
      {imageSrc && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[55%] select-none max-md:opacity-20 md:w-[50%] lg:w-[55%]">
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#1D1D1D] via-[#1D1D1D]/70 to-transparent" />
          <Image
            src={imageSrc}
            alt={displayName}
            fill
            className="object-contain object-right-bottom"
            sizes="(max-width: 768px) 55vw, 50vw"
            priority
          />
        </div>
      )}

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

        {shortDescription && (
          <p className="mt-4 max-w-xl text-base text-foreground/70 md:text-lg">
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
