const BRANDS = [
  "FOX",
  "King Shocks",
  "Baja Designs",
  "Rigid Industries",
  "Rough Country",
  "Method Race Wheels",
];

export function BrandCarousel() {
  return (
    <section className="bg-muted/50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Бренды
        </h2>
        <div className="mt-8 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-6">
          {BRANDS.map((brand: string) => (
            <div
              key={brand}
              className="flex shrink-0 items-center justify-center rounded-xl border border-border bg-card px-6 py-4 text-sm font-semibold whitespace-nowrap md:px-4"
            >
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
