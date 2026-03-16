"use client";

import { Share2 } from "lucide-react";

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
  async function handleShare() {
    const url = window.location.href;
    const shareData = {
      title: productName,
      text: `${productName} — Baja`,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled — fallback to clipboard
        await navigator.clipboard.writeText(url);
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  return (
    <div data-sticky-cta className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm md:hidden">
      <div className="flex items-center gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex-1">
          {priceType === "fixed" && price ? (
            <span className="text-lg font-bold">{formatPrice(price, currency)}</span>
          ) : (
            <span className="text-sm font-medium text-accent">Цена по запросу</span>
          )}
        </div>
        <button
          onClick={handleShare}
          className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted active:bg-muted/80"
          aria-label="Поделиться"
        >
          <Share2 className="size-4" />
          Поделиться
        </button>
      </div>
    </div>
  );
}
