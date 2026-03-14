export const SITE_NAME = "AutoParts4x4";
export const SITE_DESCRIPTION = "Автодетали из США для пикапов и SUV";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const WHATSAPP_PHONE = process.env.WHATSAPP_PHONE || "";

export const VEHICLE_BRANDS = ["Ford", "Toyota", "Dodge", "Chevrolet", "Cadillac"] as const;

export const NAV_LINKS = [
  { label: "Каталог", href: "/catalog" },
  { label: "О нас", href: "/about" },
  { label: "Доставка", href: "/delivery" },
  { label: "Контакты", href: "/contacts" },
] as const;
