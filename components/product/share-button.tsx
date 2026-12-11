"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/locale-provider";

export function ShareButton({ productName }: { productName: string }) {
  const { t } = useI18n();
  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: productName,
          text: `${productName} — Baja`,
          url,
        });
        return;
      } catch {
        // User cancelled — fall through to clipboard
      }
    }

    await navigator.clipboard.writeText(url);
  }

  return (
    <Button
      variant="outline"
      size="lg"
      className="gap-2"
      onClick={handleShare}
    >
      <Share2 className="size-4" />
      {t.product.share}
    </Button>
  );
}
