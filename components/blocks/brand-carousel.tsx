import Image from "next/image";

const BRANDS = [
  { name: "FOX", slug: "fox" },
  { name: "King Shocks", slug: "king-shocks" },
  { name: "ICON", slug: "icon" },
  { name: "Bilstein", slug: "bilstein" },
  { name: "Baja Designs", slug: "baja-designs" },
  { name: "KC HiLiTES", slug: "kc-hilites" },
  { name: "Rigid Industries", slug: "rigid-industries" },
  { name: "Diode Dynamics", slug: "diode-dynamics" },
  { name: "RotopaX", slug: "rotopax" },
  { name: "MAXTRAX", slug: "maxtrax" },
  { name: "Factor 55", slug: "factor-55" },
];

export function BrandCarousel() {
  return (
    <section className="bg-muted/50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Бренды
        </h2>
        <div className="mt-8 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-6">
          {BRANDS.map((brand) => (
            <div
              key={brand.slug}
              className="flex shrink-0 items-center justify-center rounded-xl border border-border bg-card px-4 py-3"
            >
              <Image
                src={`/images/brands/${brand.slug}.svg`}
                alt={brand.name}
                width={140}
                height={56}
                className="h-10 w-auto object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
