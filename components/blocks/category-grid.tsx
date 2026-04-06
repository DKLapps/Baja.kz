import Link from "next/link";
import { Wrench, Lightbulb, ArrowUpDown, LifeBuoy, Compass } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  suspension: <ArrowUpDown className="size-6" />,
  lighting: <Lightbulb className="size-6" />,
  accessories: <Wrench className="size-6" />,
  recovery: <LifeBuoy className="size-6" />,
  expedition: <Compass className="size-6" />,
};

const FALLBACK_CATEGORIES = [
  {
    slug: "suspension",
    name: "Подвеска",
    description: "Лифт-киты, амортизаторы, рычаги и комплектующие для бездорожья",
  },
  {
    slug: "lighting",
    name: "Автосвет",
    description: "LED-балки, фары, противотуманки и дополнительное освещение",
  },
  {
    slug: "accessories",
    name: "Аксессуары",
    description: "Бамперы, подножки, багажники и защита кузова",
  },
  {
    slug: "recovery",
    name: "Эвакуация",
    description: "Шаклы, кинетические тросы и оборудование для эвакуации",
  },
  {
    slug: "expedition",
    name: "Экспедиция",
    description: "Канистры, сэнд-траки и экспедиционное снаряжение",
  },
];

type Category = {
  slug: string;
  name: string;
  description: string | null;
};

interface CategoryGridProps {
  categories?: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const items = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  return (
    <section className="bg-muted/50 py-10 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Категории
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((cat: { slug: string; name: string; description: string | null }) => (
            <Link
              key={cat.slug}
              href={`/catalog?category=${cat.slug}`}
              className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-accent hover:shadow-md sm:p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                {CATEGORY_ICONS[cat.slug] ?? <Wrench className="size-6" />}
              </div>
              <h3 className="mt-4 text-base font-semibold">{cat.name}</h3>
              {cat.description && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {cat.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
