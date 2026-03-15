import { SITE_NAME, SITE_URL, WHATSAPP_PHONE } from "@/lib/constants";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function createProductJsonLd(product: {
  name: string;
  description?: string | null;
  price?: number | null;
  sku?: string | null;
  slug: string;
  images?: { url: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    sku: product.sku ?? undefined,
    url: `${SITE_URL}/catalog/${product.slug}`,
    image: product.images?.map((i: { url: string }) => i.url),
    ...(product.price != null && {
      offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "KZT",
        availability: "https://schema.org/InStock",
      },
    }),
  };
}

export function createFaqJsonLd(
  items: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item: { question: string; answer: string }) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function createBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item: { name: string; url: string }, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function createOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    contactPoint: WHATSAPP_PHONE
      ? {
          "@type": "ContactPoint",
          telephone: `+${WHATSAPP_PHONE}`,
          contactType: "sales",
          availableLanguage: ["Russian", "Kazakh"],
        }
      : undefined,
  };
}
