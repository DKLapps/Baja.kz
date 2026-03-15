import Link from "next/link";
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

export function ModelSelector({ models }: ModelSelectorProps) {
  if (models.length === 0) return null;

  return (
    <section className="py-16 md:py-20">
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

            return (
              <Link
                key={model.slug}
                href={`/${model.slug}`}
                className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-all hover:scale-[1.02] hover:border-accent hover:shadow-md"
              >
                <div>
                  <span className="text-sm font-semibold md:text-base">
                    {model.displayName}
                  </span>
                  {yearLabel && (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {yearLabel}
                    </span>
                  )}
                </div>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
