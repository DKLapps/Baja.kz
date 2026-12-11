import { DEFAULT_LOCALE, type Locale } from "./config";

/**
 * Category / subcategory names in kk and en, by slug. Russian keeps the name
 * edited in the admin; an unknown slug falls back to it. Kept apart from the
 * dictionaries so client components (product cards) can use it cheaply.
 */
const CATEGORY_NAMES: Record<Exclude<Locale, "ru">, Record<string, string>> = {
  kk: {
    suspension: "Аспа",
    lighting: "Автожарық",
    accessories: "Аксессуарлар",
    recovery: "Эвакуация",
    expedition: "Экспедиция",
  },
  en: {
    suspension: "Suspension",
    lighting: "Lighting",
    accessories: "Accessories",
    recovery: "Recovery",
    expedition: "Overland",
  },
};

const SUBCATEGORY_NAMES: Record<Exclude<Locale, "ru">, Record<string, string>> = {
  kk: {
    coilovers: "Койловерлер",
    shocks: "Амортизаторлар",
    "lift-kits": "Lift Kits",
    "control-arms": "Рычагтар",
    "bypass-shocks": "Bypass амортизаторлар",
    "led-pods": "LED подтар",
    "light-bars": "Жарық балкалары",
    "light-accessories": "Жарық аксессуарлары",
    "skid-plates": "Түп қорғанышы",
    "tonneau-covers": "Шанақ қақпақтары",
    "floor-mats": "Кілемшелер",
    "shackle-mounts": "Shackle Mounts",
    "hitch-recovery": "Hitch Recovery",
    "soft-shackles": "Soft Shackles",
    "kinetic-ropes": "Kinetic Ropes",
    "recovery-accessories": "Эвакуация аксессуарлары",
    "fuel-cans": "Отын канистрлері",
    "water-cans": "Су канистрлері",
    "def-cans": "DEF канистрлері",
    mounts: "Бекіткіштер",
    "traction-boards": "Сэнд-трактар",
    "expedition-accessories": "Экспедиция аксессуарлары",
  },
  en: {
    coilovers: "Coilovers",
    shocks: "Shocks",
    "lift-kits": "Lift Kits",
    "control-arms": "Control Arms",
    "bypass-shocks": "Bypass Shocks",
    "led-pods": "LED Pods",
    "light-bars": "Light Bars",
    "light-accessories": "Lighting Accessories",
    "skid-plates": "Skid Plates",
    "tonneau-covers": "Tonneau Covers",
    "floor-mats": "Floor Mats",
    "shackle-mounts": "Shackle Mounts",
    "hitch-recovery": "Hitch Recovery",
    "soft-shackles": "Soft Shackles",
    "kinetic-ropes": "Kinetic Ropes",
    "recovery-accessories": "Recovery Accessories",
    "fuel-cans": "Fuel Cans",
    "water-cans": "Water Cans",
    "def-cans": "DEF Cans",
    mounts: "Mounts",
    "traction-boards": "Traction Boards",
    "expedition-accessories": "Overland Accessories",
  },
};

export function categoryName(locale: Locale, slug: string, name: string): string {
  if (locale === DEFAULT_LOCALE) return name;
  return CATEGORY_NAMES[locale as Exclude<Locale, "ru">][slug] ?? name;
}

export function subcategoryName(locale: Locale, slug: string, name: string): string {
  if (locale === DEFAULT_LOCALE) return name;
  return SUBCATEGORY_NAMES[locale as Exclude<Locale, "ru">][slug] ?? name;
}
