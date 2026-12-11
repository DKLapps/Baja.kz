export const SITE_NAME = "Baja";
export const SITE_DESCRIPTION =
  "Автозапчасти и тюнинг из США для пикапов и внедорожников с доставкой по Казахстану: Алматы, Астана и вся страна. Подвеска, автосвет, аксессуары — подбор и консультация.";
// Canonical origin, no trailing slash. Production must set the www host
// (https://www.baja.kz) — the apex redirects there.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const WHATSAPP_PHONE = process.env.WHATSAPP_PHONE || "";

export const VEHICLE_BRANDS = ["Ford", "Toyota", "Dodge", "Chevrolet", "Cadillac"] as const;

/** Main menu; labels are `nav.<key>` in lib/i18n/dictionaries. */
export const NAV_LINKS = [
  { key: "catalog", href: "/catalog" },
  { key: "about", href: "/about" },
  { key: "delivery", href: "/delivery" },
  { key: "contacts", href: "/contacts" },
] as const;
