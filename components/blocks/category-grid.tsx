import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName } from "@/lib/i18n/names";
import { Wrench, Lightbulb, ArrowUpDown, LifeBuoy, Compass } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  suspension: <ArrowUpDown className="size-5" />,
  lighting: <Lightbulb className="size-5" />,
  accessories: <Wrench className="size-5" />,
  recovery: <LifeBuoy className="size-5" />,
  expedition: <Compass className="size-5" />,
};

const FALLBACK_CATEGORIES = [
  { slug: "suspension", name: "Подвеска", description: null },
  { slug: "lighting", name: "Автосвет", description: null },
  { slug: "accessories", name: "Аксессуары", description: null },
  { slug: "recovery", name: "Эвакуация", description: null },
  { slug: "expedition", name: "Экспедиция", description: null },
];

type Category = {
  slug: string;
  name: string;
  description: string | null;
};

interface CategoryGridProps {
  categories?: Category[];
  locale: Locale;
}

export function CategoryGrid({ categories, locale }: CategoryGridProps) {
  const t = getDictionary(locale);
  const items = (
    categories && categories.length > 0
      ? categories
      : FALLBACK_CATEGORIES
  ).map((c) => ({ ...c, name: categoryName(locale, c.slug, c.name) }));

  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          {t.header.categories}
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
