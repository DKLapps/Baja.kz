import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { MessageCircle, FileText } from "lucide-react";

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
};

function formatPrice(price: unknown, currency: string | null): string {
  const num = Number(price);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat("ru-RU", {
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

export function ProductInfo({ product }: ProductInfoProps) {
  const whatsappMessage = `Здравствуйте! Интересует товар: ${product.name}. Подскажите совместимость и цену.`;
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
              ? "bg-green-600/15 text-green-700 dark:bg-green-500/20 dark:text-green-400"
              : "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400"
          }
        >
          {product.status === "in_stock" ? "В наличии" : "Под заказ"}
        </Badge>
        {product.isNew && (
          <Badge className="bg-blue-600/15 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400">
            Новинка
          </Badge>
        )}
      </div>

      {/* Price */}
      <div className="text-xl font-bold md:text-2xl">
        {product.priceType === "fixed" && product.price ? (
          <span>{formatPrice(product.price, product.currency)}</span>
        ) : (
          <span className="text-amber-600 dark:text-amber-400">
            Цена по запросу
          </span>
        )}
      </div>

      {/* Compatibility summary */}
      {compatSummary.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Совместимость
          </span>
          <p className="text-sm text-foreground/80">
            {compatSummary.map(formatCompatLabel).join(", ")}
            {product.compatibilities.length > 3 && (
              <span className="text-muted-foreground">
                {" "}
                и ещё {product.compatibilities.length - 3}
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
          className="gap-2 bg-amber-500 text-white hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700"
          render={
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />
          }
        >
          <MessageCircle className="size-5" />
          Написать в WhatsApp
        </Button>
        <Button variant="outline" size="lg" className="gap-2">
          <FileText className="size-4" />
          Оставить заявку
        </Button>
      </div>

      {/* SKU */}
      {product.sku && (
        <span className="text-xs text-muted-foreground">
          Артикул: {product.sku}
        </span>
      )}
    </div>
  );
}
