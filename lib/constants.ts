export const SITE_NAME = "Baja";
export const SITE_DESCRIPTION =
  "Автозапчасти и тюнинг из США для пикапов и внедорожников с доставкой по Казахстану: Алматы, Астана и вся страна. Подвеска, автосвет, аксессуары — подбор и консультация.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const WHATSAPP_PHONE = process.env.WHATSAPP_PHONE || "";

export const VEHICLE_BRANDS = ["Ford", "Toyota", "Dodge", "Chevrolet", "Cadillac"] as const;

export const NAV_LINKS = [
  { label: "Каталог", href: "/catalog" },
  { label: "О нас", href: "/about" },
  { label: "Доставка", href: "/delivery" },
  { label: "Контакты", href: "/contacts" },
] as const;
