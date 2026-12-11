import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";
import { ShareButton } from "./share-button";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { fmt } from "@/lib/i18n/format";


type Compatibility = {
  model: { displayName: string };
  yearFrom: number | null;
  yearTo: number | null;
};

type ProductInfoProps = {
  product: {
    name: string;
    sku: string | null;
    shortDescription: string | null;
    priceType: string;
    price: unknown;
    currency: string | null;
    status: string;
    isNew: boolean;
    productBrand: { name: string } | null;
    compatibilities: Compatibility[];
  };
  locale: Locale;
};

function formatPrice(price: unknown, currency: string | null, locale: Locale): string {
  const num = Number(price);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: currency || "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

function formatCompatLabel(c: Compatibility): string {
  const years = c.yearFrom
    ? ` ${c.yearFrom}${c.yearTo ? `\u2013${c.yearTo}` : "+"}`
    : "";
  return `${c.model.displayName}${years}`;
}

export function ProductInfo({ product, locale }: ProductInfoProps) {
  const dict = getDictionary(locale);
  const t = dict.product;
  const whatsappMessage = fmt(t.whatsappMessage, { name: product.name });
  const whatsappUrl = getWhatsAppUrl(whatsappMessage);
  const compatSummary = product.compatibilities.slice(0, 3);

  return (
    <div className="flex flex-col gap-5">
      {/* Brand */}
      {product.productBrand && (
        <span className="text-sm font-medium text-muted-foreground">
          {product.productBrand.name}
        </span>
      )}

      {/* Name */}
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl lg:text-4xl">
        {product.name}
      </h1>

      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={product.status === "in_stock" ? "default" : "secondary"}
          className={
            product.status === "in_stock"
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-muted text-muted-foreground"
          }
        >
          {product.status === "in_stock" ? t.inStock : t.preorder}
        </Badge>
        {product.isNew && (
          <Badge className="bg-accent/15 text-accent">
            {t.new}
          </Badge>
        )}
      </div>

      {/* Price */}
      <div className="text-xl font-bold md:text-2xl">
        {product.priceType === "fixed" && product.price ? (
          <span>{formatPrice(product.price, product.currency, locale)}</span>
        ) : (
          <span className="text-accent">
            {t.priceOnRequest}
          </span>
        )}
      </div>

      {/* Compatibility summary */}
      {compatSummary.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.compatibility}
          </span>
          <p className="text-sm text-foreground/80">
            {compatSummary.map(formatCompatLabel).join(", ")}
            {product.compatibilities.length > 3 && (
              <span className="text-muted-foreground">
                {" "}
                {fmt(t.andMore, { n: product.compatibilities.length - 3 })}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Short description */}
      {product.shortDescription && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {product.shortDescription}
        </p>
      )}

      {/* CTAs */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button
          size="lg"
          className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
          render={
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />
          }
        >
          <MessageCircle className="size-5" />
          {dict.common.writeWhatsApp}
        </Button>
        <ShareButton productName={product.name} />
      </div>

      {/* SKU */}
      {product.sku && (
        <span className="text-xs text-muted-foreground">
          {fmt(t.sku, { sku: product.sku })}
        </span>
      )}
    </div>
  );
}
