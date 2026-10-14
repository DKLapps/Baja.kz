"use client";

import { useEffect } from "react";
import { trackWhatsAppClick } from "@/lib/analytics";

/**
 * WhatsApp is the main conversion, but no link reported it. One delegated
 * listener catches every wa.me link (header, product CTA, floating button…)
 * and reports the page it was clicked on.
 */
export function LeadTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href*="wa.me/"]');
      if (link) trackWhatsAppClick(window.location.pathname);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
