import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

type Model = {
  slug: string;
  displayName: string;
  yearFrom: number | null;
  yearTo: number | null;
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

export function ModelSelector({ models }: ModelSelectorProps) {
  if (models.length === 0) return null;

  return (
    <section className="py-10 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Выберите модель
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {models.map((model: Model) => {
            const yearLabel = model.yearFrom
              ? model.yearTo
                ? `${model.yearFrom}–${model.yearTo}`
                : `${model.yearFrom}+`
              : null;

            const imageSrc = MODEL_IMAGES[model.slug];

            return (
              <Link
                key={model.slug}
                href={`/${model.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:scale-[1.02] hover:border-accent hover:shadow-md"
              >
                {/* Vehicle image */}
                <div className="relative h-28 w-full overflow-hidden bg-gradient-to-b from-muted/30 to-muted/60 sm:h-32 md:h-36">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={model.displayName}
                      fill
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-3xl font-black text-muted-foreground/20">
                        4×4
                      </span>
                    </div>
                  )}
                </div>

                {/* Text content */}
                <div className="flex items-center justify-between p-3 md:p-4">
                  <div>
                    <span className="text-sm font-semibold md:text-base">
                      {model.displayName}
                    </span>
                    {yearLabel && (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {yearLabel}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
