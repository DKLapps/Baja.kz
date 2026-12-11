import Image from "next/image";
import NextLink from "next/link";
import { Badge } from "@/components/ui/badge";
import { productImageSrc } from "@/lib/images";
import { INTL_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import { categoryName } from "@/lib/i18n/names";

// Few strings, kept here: the card also renders inside client components,
// which should not pull in the whole dictionaries.
const LABELS: Record<Locale, { onRequest: string; inStock: string; preorder: string; more: string }> = {
  ru: { onRequest: "По запросу", inStock: "В наличии", preorder: "Под заказ", more: "Подробнее" },
  kk: { onRequest: "Сұраныс бойынша", inStock: "Қоймада бар", preorder: "Тапсырыспен", more: "Толығырақ" },
  en: { onRequest: "Price on request", inStock: "In stock", preorder: "Made to order", more: "Details" },
};

type ProductCardProps = {
  /** Above-the-fold card: load its image eagerly with high priority (LCP). */
  priority?: boolean;
  locale: Locale;
  product: {
    slug: string;
    name: string;
    priceType: string;
    price: unknown;
    status: string;
    productBrand: { name: string } | null;
    category?: { name: string; slug?: string } | null;
    images: { url: string; alt: string | null }[];
    compatibilities: { model: { displayName: string }; yearFrom: number | null; yearTo: number | null }[];
  };
};

function formatPrice(price: unknown, locale: Locale): string {
  const num = Number(price);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function ProductCard({ product, priority = false, locale }: ProductCardProps) {
  const t = LABELS[locale];
  const primaryImage = product.images[0];
  const firstCompat = product.compatibilities[0];

  const compatLabel = firstCompat
    ? `${firstCompat.model.displayName}${
        firstCompat.yearFrom
          ? ` ${firstCompat.yearFrom}${firstCompat.yearTo ? `–${firstCompat.yearTo}` : "+"}`
          : ""
      }`
    : null;

  return (
    <NextLink
      href={localePath(locale, `/product/${product.slug}`)}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-accent hover:shadow-md"
    >
      {/* Image */}
      <div className={`relative aspect-square w-full sm:aspect-[4/3] ${primaryImage ? "bg-white" : "bg-muted"}`}>
        {primaryImage ? (
          <Image
            src={productImageSrc(primaryImage.url)}
            alt={primaryImage.alt ?? product.name}
            fill
            sizes="(max-width: 1024px) 50vw, 320px"
            className="object-contain p-2 transition-transform group-hover:scale-105"
            preload={priority}
            fetchPriority={priority ? "high" : "auto"}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <svg className="size-8 sm:size-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        {product.productBrand && (
          <span className="text-[11px] font-medium text-muted-foreground sm:text-xs">
            {product.productBrand.name}
          </span>
        )}
        <h3 className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug sm:mt-1 sm:text-sm">
          {product.name}
        </h3>

        {(product.category || compatLabel) && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.category && (
              <Badge variant="outline" className="text-[10px] sm:text-[11px]">
                {categoryName(locale, product.category.slug ?? "", product.category.name)}
              </Badge>
            )}
            {compatLabel && (
              <Badge variant="secondary" className="text-[10px] sm:text-[11px]">
                {compatLabel}
              </Badge>
            )}
          </div>
        )}

        <div className="mt-auto pt-2 sm:pt-3">
          {product.priceType === "fixed" && product.price ? (
            <span className="text-sm font-bold sm:text-base">{formatPrice(product.price, locale)}</span>
          ) : (
            <Badge variant="outline" className="text-[11px]">
              {t.onRequest}
            </Badge>
          )}

          <div className="mt-1 sm:mt-2">
            <Badge
              variant="secondary"
              className={`text-[10px] sm:text-[11px] ${product.status === "in_stock" ? "bg-emerald-500/15 text-emerald-400" : ""}`}
            >
              {product.status === "in_stock" ? t.inStock : t.preorder}
            </Badge>
          </div>
        </div>

        <div className="mt-3 hidden items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90 sm:flex">
          {t.more}
        </div>
      </div>
    </NextLink>
  );
}
