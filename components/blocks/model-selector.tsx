"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type Model = {
  slug: string;
  displayName: string;
  yearFrom: number | null;
  yearTo: number | null;
  brand: { slug: string; name: string };
};

interface ModelSelectorProps {
  models: Model[];
}

const MODEL_IMAGES: Record<string, string> = {
  "toyota-4runner": "/images/models/toyota-4runner.png",
  "ford-raptor": "/images/models/ford-raptor.png",
  "ford-bronco": "/images/models/ford-bronco.png",
  "ford-f150": "/images/models/ford-f150.png",
  "ford-ranger": "/images/models/ford-ranger.png",
  "toyota-tacoma": "/images/models/toyota-tacoma.png",
  "toyota-tundra": "/images/models/toyota-tundra.png",
  "toyota-fj-cruiser": "/images/models/toyota-fj-cruiser.png",
  "toyota-land-cruiser": "/images/models/toyota-land-cruiser.png",
  "dodge-ram": "/images/models/dodge-ram.png",
  "chevrolet-silverado": "/images/models/chevrolet-silverado.png",
  "cadillac-escalade": "/images/models/cadillac-escalade.png",
  "jeep-wrangler-jk": "/images/models/jeep-wrangler-jk.png",
  "jeep-wrangler-jl": "/images/models/jeep-wrangler-jl.png",
  "jeep-gladiator": "/images/models/jeep-gladiator.png",
  "gmc-sierra": "/images/models/gmc-sierra.png",
};

function yearLabel(model: Model) {
  if (!model.yearFrom) return null;
  return model.yearTo ? `${model.yearFrom}–${model.yearTo}` : `${model.yearFrom}+`;
}

export function ModelSelector({ models }: ModelSelectorProps) {
  // Group models by brand, sorted by model count (most popular brands first)
  const brands = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; models: Model[] }>();
    for (const m of models) {
      if (!m.brand) continue;
      const entry = map.get(m.brand.slug) ?? {
        slug: m.brand.slug,
        name: m.brand.name,
        models: [],
      };
      entry.models.push(m);
      map.set(m.brand.slug, entry);
    }
    return [...map.values()].sort((a, b) => b.models.length - a.models.length);
  }, [models]);

  const [activeBrand, setActiveBrand] = useState(() => brands[0]?.slug ?? "");

  if (brands.length === 0) return null;

  const current = brands.find((b) => b.slug === activeBrand) ?? brands[0];

  return (
    <section className="bg-muted/50 py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Подберите запчасти по автомобилю
        </h2>
        <p className="mt-2 text-muted-foreground">
          Сначала выберите марку, затем модель
        </p>

        {/* Brand tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {brands.map((brand) => {
            const isActive = brand.slug === current.slug;
            return (
              <button
                key={brand.slug}
                type="button"
                onClick={() => setActiveBrand(brand.slug)}
                aria-pressed={isActive}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {brand.name}
                <span
                  className={`ml-1.5 text-xs ${
                    isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                  }`}
                >
                  {brand.models.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Models of selected brand — compact cards */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {current.models.map((model) => {
            const label = yearLabel(model);
            const imageSrc = MODEL_IMAGES[model.slug];
            return (
              <Link
                key={model.slug}
                href={`/${model.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 transition-all hover:border-accent hover:bg-muted"
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted/60">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={model.displayName}
                      fill
                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                      sizes="48px"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-black text-muted-foreground/30">
                      4×4
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold leading-tight">
                    {model.displayName}
                  </span>
                  {label && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {label}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
