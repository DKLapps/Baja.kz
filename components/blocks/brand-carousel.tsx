import Image from "next/image";
import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type Brand = {
  name: string;
  slug: string;
  /** Logo file under /public/images/brands. Omit to render a text wordmark. */
  logo?: string;
  /** Monochrome white logo — invert to display on the light chip. */
  invert?: boolean;
};

const BRANDS: Brand[] = [
  { name: "FOX", slug: "fox", logo: "fox.png" },
  { name: "King Shocks", slug: "king-shocks", logo: "king-shocks.png" },
  { name: "ICON", slug: "icon" },
  { name: "Bilstein", slug: "bilstein" },
  { name: "Baja Designs", slug: "baja-designs", logo: "baja-designs.png" },
  { name: "KC HiLiTES", slug: "kc-hilites" },
  { name: "Rigid Industries", slug: "rigid-industries", logo: "rigid-industries.png", invert: true },
  { name: "Diode Dynamics", slug: "diode-dynamics" },
  { name: "RotopaX", slug: "rotopax", logo: "rotopax.png" },
  { name: "MAXTRAX", slug: "maxtrax", logo: "maxtrax.png" },
  { name: "Factor 55", slug: "factor-55", logo: "factor-55.jpg" },
];

export function BrandCarousel({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).home;
  return (
    <section className="bg-muted/50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{t.brandsTitle}</h2>
        <p className="mt-2 text-muted-foreground">
          {t.brandsSubtitle}
        </p>
        <div className="mt-8 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible lg:grid-cols-6">
          {BRANDS.map((brand) => (
            <Link
              key={brand.slug}
              href={`/brand/${brand.slug}`}
              className="flex h-20 w-36 shrink-0 items-center justify-center rounded-xl bg-white px-5 transition-transform hover:scale-[1.03] md:h-24 md:w-auto"
            >
              {brand.logo ? (
                <Image
                  src={`/images/brands/${brand.logo}`}
                  alt={brand.name}
                  width={160}
                  height={64}
                  className={`max-h-10 w-auto object-contain md:max-h-12 ${
                    brand.invert ? "[filter:invert(1)]" : ""
                  }`}
                />
              ) : (
                <span className="text-center text-base font-extrabold tracking-tight text-neutral-800 md:text-lg">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
