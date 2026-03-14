declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window !== "undefined") {
    window.gtag?.("event", name, params);
    window.fbq?.("track", name, params);
  }
}

export function trackWhatsAppClick(context: string) {
  trackEvent("click_whatsapp", { context });
}

export function trackInquirySubmit(type: string) {
  trackEvent("submit_inquiry", { type });
}

export function trackProductView(productName: string, category: string) {
  trackEvent("view_product", { product: productName, category });
}
