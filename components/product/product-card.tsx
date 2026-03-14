import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type ProductCardProps = {
  product: {
    slug: string;
    name: string;
    priceType: string;
    price: unknown;
    status: string;
    productBrand: { name: string } | null;
    images: { url: string; alt: string | null }[];
    compatibilities: { model: { displayName: string }; yearFrom: number | null; yearTo: number | null }[];
  };
};

function formatPrice(price: unknown): string {
  const num = Number(price);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function ProductCard({ product }: ProductCardProps) {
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
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-accent hover:shadow-md"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full bg-muted">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt ?? product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <svg className="size-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {product.productBrand && (
          <span className="text-xs font-medium text-muted-foreground">
            {product.productBrand.name}
          </span>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">
          {product.name}
        </h3>

        {compatLabel && (
          <Badge variant="secondary" className="mt-2 w-fit text-[11px]">
            {compatLabel}
          </Badge>
        )}

        <div className="mt-auto pt-3">
          {product.priceType === "fixed" && product.price ? (
            <span className="text-base font-bold">{formatPrice(product.price)}</span>
          ) : (
            <Badge variant="outline" className="text-[11px]">
              Цена по запросу
            </Badge>
          )}

          <div className="mt-2">
            <Badge
              variant={product.status === "in_stock" ? "default" : "secondary"}
              className="text-[11px]"
            >
              {product.status === "in_stock" ? "В наличии" : "Под заказ"}
            </Badge>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
          Подробнее
        </div>
      </div>
    </Link>
  );
}
