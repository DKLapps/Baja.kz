import Link from "next/link";
import { Wrench, Lightbulb, ArrowUpDown, LifeBuoy, Compass } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  suspension: <ArrowUpDown className="size-5" />,
  lighting: <Lightbulb className="size-5" />,
  accessories: <Wrench className="size-5" />,
  recovery: <LifeBuoy className="size-5" />,
  expedition: <Compass className="size-5" />,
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
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Категории
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((cat: { slug: string; name: string; description: string | null }) => (
            <Link
              key={cat.slug}
              href={`/catalog?category=${cat.slug}`}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 transition-all hover:border-accent hover:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground [&_svg]:size-5">
                {CATEGORY_ICONS[cat.slug] ?? <Wrench className="size-5" />}
              </span>
              <span className="text-sm font-semibold leading-tight md:text-base">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
