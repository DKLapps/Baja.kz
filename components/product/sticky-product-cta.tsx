"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

type StickyProductCtaProps = {
  productName: string;
  price: unknown;
  priceType: string;
  currency: string | null;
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

export function StickyProductCta({ productName, price, priceType, currency }: StickyProductCtaProps) {
  const whatsappMessage = `Здравствуйте! Интересует товар: ${productName}.`;
  const whatsappUrl = getWhatsAppUrl(whatsappMessage);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm md:hidden">
      <div className="flex items-center gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex-1">
          {priceType === "fixed" && price ? (
            <span className="text-lg font-bold">{formatPrice(price, currency)}</span>
          ) : (
            <span className="text-sm font-medium text-accent">Цена по запросу</span>
          )}
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 active:bg-accent/80"
        >
          <MessageCircle className="size-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
