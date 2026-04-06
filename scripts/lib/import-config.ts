/**
 * Data mapping configuration for importing products from Google Sheets.
 * Maps spreadsheet values to database slugs, IDs, and structures.
 */

// ─── Vehicle Brands ─────────────────────────────────────────────────────────

export interface VehicleBrandConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export const VEHICLE_BRANDS: Record<string, VehicleBrandConfig> = {
  ford: {
    id: "brand-ford",
    name: "Ford",
    slug: "ford",
    description: "Американский автопроизводитель, известный своими пикапами и внедорожниками.",
  },
  toyota: {
    id: "brand-toyota",
    name: "Toyota",
    slug: "toyota",
    description: "Японский автопроизводитель, лидер в производстве надёжных внедорожников.",
  },
  dodge: {
    id: "brand-dodge",
    name: "Dodge",
    slug: "dodge",
    description: "Американский бренд, известный мощными пикапами и маслкарами.",
  },
  chevrolet: {
    id: "brand-chevrolet",
    name: "Chevrolet",
    slug: "chevrolet",
    description: "Один из крупнейших автопроизводителей США с широкой линейкой внедорожников.",
  },
  cadillac: {
    id: "brand-cadillac",
    name: "Cadillac",
    slug: "cadillac",
    description: "Премиальный американский бренд, известный роскошными внедорожниками.",
  },
  jeep: {
    id: "brand-jeep",
    name: "Jeep",
    slug: "jeep",
    description: "Легендарный американский бренд, символ настоящего бездорожья.",
  },
  gmc: {
    id: "brand-gmc",
    name: "GMC",
    slug: "gmc",
    description: "Профессиональная линейка грузовиков и внедорожников General Motors.",
  },
};

// ─── Vehicle Models ─────────────────────────────────────────────────────────

export interface VehicleModelConfig {
  id: string;
  brandSlug: string;
  name: string;
  slug: string;
  displayName: string;
  shortDescription: string;
  yearFrom: number;
  generations: GenerationConfig[];
}

export interface GenerationConfig {
  id: string;
  name: string;
  slug: string;
  yearFrom: number;
  yearTo?: number;
}

export const VEHICLE_MODELS: VehicleModelConfig[] = [
  // Ford
  {
    id: "model-ford-raptor",
    brandSlug: "ford",
    name: "Raptor",
    slug: "ford-raptor",
    displayName: "Ford Raptor",
    shortDescription: "Высокопроизводительный внедорожный пикап Ford",
    yearFrom: 2010,
    generations: [
      { id: "gen-raptor-1", name: "Gen 1 (2010–2014)", slug: "gen-1", yearFrom: 2010, yearTo: 2014 },
      { id: "gen-raptor-2", name: "Gen 2 (2017–2020)", slug: "gen-2", yearFrom: 2017, yearTo: 2020 },
      { id: "gen-raptor-3", name: "Gen 3 (2021+)", slug: "gen-3", yearFrom: 2021 },
    ],
  },
  {
    id: "model-ford-bronco",
    brandSlug: "ford",
    name: "Bronco",
    slug: "ford-bronco",
    displayName: "Ford Bronco",
    shortDescription: "Легендарный внедорожник Ford, возрождённый в 2021 году",
    yearFrom: 2021,
    generations: [
      { id: "gen-bronco-6", name: "Gen 6 (2021+)", slug: "gen-6", yearFrom: 2021 },
    ],
  },
  {
    id: "model-ford-f150",
    brandSlug: "ford",
    name: "F-150",
    slug: "ford-f150",
    displayName: "Ford F-150",
    shortDescription: "Бестселлер среди полноразмерных пикапов в США",
    yearFrom: 2009,
    generations: [
      { id: "gen-f150-12", name: "12-е поколение (2009–2014)", slug: "gen-12", yearFrom: 2009, yearTo: 2014 },
      { id: "gen-f150-13", name: "13-е поколение (2015–2020)", slug: "gen-13", yearFrom: 2015, yearTo: 2020 },
      { id: "gen-f150-14", name: "14-е поколение (2021+)", slug: "gen-14", yearFrom: 2021 },
    ],
  },
  {
    id: "model-ford-ranger",
    brandSlug: "ford",
    name: "Ranger",
    slug: "ford-ranger",
    displayName: "Ford Ranger",
    shortDescription: "Среднеразмерный пикап Ford для работы и приключений",
    yearFrom: 2019,
    generations: [
      { id: "gen-ranger-current", name: "Текущее поколение (2019+)", slug: "gen-current", yearFrom: 2019 },
    ],
  },
  // Toyota
  {
    id: "model-toyota-tacoma",
    brandSlug: "toyota",
    name: "Tacoma",
    slug: "toyota-tacoma",
    displayName: "Toyota Tacoma",
    shortDescription: "Среднеразмерный пикап Toyota, популярный для бездорожья",
    yearFrom: 2005,
    generations: [
      { id: "gen-tacoma-2", name: "2-е поколение (2005–2015)", slug: "gen-2", yearFrom: 2005, yearTo: 2015 },
      { id: "gen-tacoma-3", name: "3-е поколение (2016–2023)", slug: "gen-3", yearFrom: 2016, yearTo: 2023 },
      { id: "gen-tacoma-4", name: "4-е поколение (2024+)", slug: "gen-4", yearFrom: 2024 },
    ],
  },
  {
    id: "model-toyota-4runner",
    brandSlug: "toyota",
    name: "4Runner",
    slug: "toyota-4runner",
    displayName: "Toyota 4Runner",
    shortDescription: "Рамный внедорожник Toyota с отличной проходимостью",
    yearFrom: 2003,
    generations: [
      { id: "gen-4runner-4", name: "4-е поколение (2003–2009)", slug: "gen-4", yearFrom: 2003, yearTo: 2009 },
      { id: "gen-4runner-5", name: "5-е поколение (2010–2024)", slug: "gen-5", yearFrom: 2010, yearTo: 2024 },
      { id: "gen-4runner-6", name: "6-е поколение (2025+)", slug: "gen-6", yearFrom: 2025 },
    ],
  },
  {
    id: "model-toyota-tundra",
    brandSlug: "toyota",
    name: "Tundra",
    slug: "toyota-tundra",
    displayName: "Toyota Tundra",
    shortDescription: "Полноразмерный пикап Toyota для серьёзной работы",
    yearFrom: 2007,
    generations: [
      { id: "gen-tundra-2", name: "2-е поколение (2007–2021)", slug: "gen-2", yearFrom: 2007, yearTo: 2021 },
      { id: "gen-tundra-3", name: "3-е поколение (2022+)", slug: "gen-3", yearFrom: 2022 },
    ],
  },
  {
    id: "model-toyota-fj-cruiser",
    brandSlug: "toyota",
    name: "FJ Cruiser",
    slug: "toyota-fj-cruiser",
    displayName: "Toyota FJ Cruiser",
    shortDescription: "Культовый ретро-внедорожник Toyota",
    yearFrom: 2007,
    generations: [
      { id: "gen-fj-1", name: "Единственное поколение (2007–2014)", slug: "gen-1", yearFrom: 2007, yearTo: 2014 },
    ],
  },
  {
    id: "model-toyota-land-cruiser",
    brandSlug: "toyota",
    name: "Land Cruiser",
    slug: "toyota-land-cruiser",
    displayName: "Toyota Land Cruiser",
    shortDescription: "Легендарный внедорожник Toyota, эталон проходимости",
    yearFrom: 1984,
    generations: [
      { id: "gen-lc-70", name: "70-я серия", slug: "gen-70", yearFrom: 1984 },
      { id: "gen-lc-200", name: "200-я серия (2008–2021)", slug: "gen-200", yearFrom: 2008, yearTo: 2021 },
      { id: "gen-lc-250", name: "250-я серия (2024+)", slug: "gen-250", yearFrom: 2024 },
      { id: "gen-lc-300", name: "300-я серия (2022+)", slug: "gen-300", yearFrom: 2022 },
    ],
  },
  // Dodge
  {
    id: "model-dodge-ram",
    brandSlug: "dodge",
    name: "Ram 1500",
    slug: "dodge-ram",
    displayName: "Dodge Ram 1500",
    shortDescription: "Полноразмерный пикап с мощными двигателями и комфортным салоном",
    yearFrom: 2009,
    generations: [
      { id: "gen-ram-4", name: "4-е поколение (2009–2018)", slug: "gen-4", yearFrom: 2009, yearTo: 2018 },
      { id: "gen-ram-5", name: "5-е поколение (2019+)", slug: "gen-5", yearFrom: 2019 },
    ],
  },
  // Chevrolet
  {
    id: "model-chevrolet-silverado",
    brandSlug: "chevrolet",
    name: "Silverado 1500",
    slug: "chevrolet-silverado",
    displayName: "Chevrolet Silverado 1500",
    shortDescription: "Флагманский полноразмерный пикап Chevrolet",
    yearFrom: 2007,
    generations: [
      { id: "gen-silverado-3", name: "3-е поколение (2007–2013)", slug: "gen-3", yearFrom: 2007, yearTo: 2013 },
      { id: "gen-silverado-4", name: "4-е поколение (2014–2018)", slug: "gen-4", yearFrom: 2014, yearTo: 2018 },
      { id: "gen-silverado-5", name: "5-е поколение (2019+)", slug: "gen-5", yearFrom: 2019 },
    ],
  },
  // Cadillac
  {
    id: "model-cadillac-escalade",
    brandSlug: "cadillac",
    name: "Escalade",
    slug: "cadillac-escalade",
    displayName: "Cadillac Escalade",
    shortDescription: "Роскошный полноразмерный внедорожник Cadillac",
    yearFrom: 2021,
    generations: [
      { id: "gen-escalade-5", name: "5-е поколение (2021+)", slug: "gen-5", yearFrom: 2021 },
    ],
  },
  // Jeep
  {
    id: "model-jeep-wrangler-jk",
    brandSlug: "jeep",
    name: "Wrangler JK",
    slug: "jeep-wrangler-jk",
    displayName: "Jeep Wrangler JK",
    shortDescription: "Третье поколение легендарного Jeep Wrangler",
    yearFrom: 2007,
    generations: [
      { id: "gen-wrangler-jk", name: "JK (2007–2018)", slug: "jk", yearFrom: 2007, yearTo: 2018 },
    ],
  },
  {
    id: "model-jeep-wrangler-jl",
    brandSlug: "jeep",
    name: "Wrangler JL",
    slug: "jeep-wrangler-jl",
    displayName: "Jeep Wrangler JL",
    shortDescription: "Четвёртое поколение Jeep Wrangler с современными технологиями",
    yearFrom: 2018,
    generations: [
      { id: "gen-wrangler-jl", name: "JL (2018+)", slug: "jl", yearFrom: 2018 },
    ],
  },
  {
    id: "model-jeep-gladiator",
    brandSlug: "jeep",
    name: "Gladiator JT",
    slug: "jeep-gladiator",
    displayName: "Jeep Gladiator JT",
    shortDescription: "Пикап на базе Wrangler JL для работы и бездорожья",
    yearFrom: 2020,
    generations: [
      { id: "gen-gladiator-jt", name: "JT (2020+)", slug: "jt", yearFrom: 2020 },
    ],
  },
  // GMC
  {
    id: "model-gmc-sierra",
    brandSlug: "gmc",
    name: "Sierra 1500",
    slug: "gmc-sierra",
    displayName: "GMC Sierra 1500",
    shortDescription: "Полноразмерный пикап GMC премиум-класса",
    yearFrom: 2007,
    generations: [
      { id: "gen-sierra-3", name: "3-е поколение (2007–2013)", slug: "gen-3", yearFrom: 2007, yearTo: 2013 },
      { id: "gen-sierra-4", name: "4-е поколение (2014–2018)", slug: "gen-4", yearFrom: 2014, yearTo: 2018 },
      { id: "gen-sierra-5", name: "5-е поколение (2019+)", slug: "gen-5", yearFrom: 2019 },
    ],
  },
];

// ─── Categories ─────────────────────────────────────────────────────────────

export interface CategoryConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  subcategories: SubcategoryConfig[];
}

export interface SubcategoryConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "cat-suspension",
    name: "Подвеска",
    slug: "suspension",
    description: "Лифт-киты, амортизаторы, койловеры и рычаги для улучшения внедорожных характеристик",
    icon: "🔧",
    subcategories: [
      { id: "sub-coilovers", name: "Койловеры", slug: "coilovers", description: "Coil-Over амортизаторы с регулировкой высоты" },
      { id: "sub-shocks", name: "Амортизаторы", slug: "shocks", description: "Передние и задние амортизаторы" },
      { id: "sub-lift-kits", name: "Lift Kits", slug: "lift-kits", description: "Комплекты для подъёма подвески" },
      { id: "sub-control-arms", name: "Рычаги", slug: "control-arms", description: "Верхние и нижние рычаги подвески (UCA/LCA)" },
      { id: "sub-bypass-shocks", name: "Bypass амортизаторы", slug: "bypass-shocks", description: "Амортизаторы с внутренним байпасом для максимальной производительности" },
    ],
  },
  {
    id: "cat-lighting",
    name: "Автосвет",
    slug: "lighting",
    description: "LED фары, лайтбары, прожекторы и аксессуары для освещения",
    icon: "💡",
    subcategories: [
      { id: "sub-led-pods", name: "LED поды", slug: "led-pods", description: "Компактные LED светильники" },
      { id: "sub-light-bars", name: "Лайтбары", slug: "light-bars", description: "Световые балки различной длины" },
      { id: "sub-light-accessories", name: "Аксессуары света", slug: "light-accessories", description: "Провода, линзы, крепления и защита" },
    ],
  },
  {
    id: "cat-accessories",
    name: "Аксессуары",
    slug: "accessories",
    description: "Защита днища, тоннеау-крышки, коврики и прочие аксессуары",
    icon: "🛡️",
    subcategories: [
      { id: "sub-skid-plates", name: "Защита днища", slug: "skid-plates", description: "Защитные пластины для днища" },
      { id: "sub-tonneau", name: "Тоннеау-крышки", slug: "tonneau-covers", description: "Крышки для кузова пикапа" },
      { id: "sub-floor-mats", name: "Коврики", slug: "floor-mats", description: "Автомобильные коврики" },
    ],
  },
  {
    id: "cat-recovery",
    name: "Эвакуация",
    slug: "recovery",
    description: "Оборудование для самовытаскивания и эвакуации: шаклы, кинетические тросы, крюки",
    icon: "🪝",
    subcategories: [
      { id: "sub-shackle-mounts", name: "Shackle Mounts", slug: "shackle-mounts", description: "Крюки и крепления для лебёдки (UltraHook, FlatLink, ProLink)" },
      { id: "sub-hitch-recovery", name: "Hitch Recovery", slug: "hitch-recovery", description: "Точки эвакуации на фаркоп (HitchLink)" },
      { id: "sub-soft-shackles", name: "Soft Shackles", slug: "soft-shackles", description: "Мягкие шаклы из синтетического троса" },
      { id: "sub-kinetic-ropes", name: "Kinetic Ropes", slug: "kinetic-ropes", description: "Кинетические тросы для рывковой эвакуации" },
      { id: "sub-recovery-accessories", name: "Аксессуары эвакуации", slug: "recovery-accessories", description: "Дополнительное оборудование для эвакуации" },
    ],
  },
  {
    id: "cat-expedition",
    name: "Экспедиция",
    slug: "expedition",
    description: "Канистры, крепления и экспедиционное оборудование для дальних поездок",
    icon: "⛺",
    subcategories: [
      { id: "sub-fuel-cans", name: "Топливные канистры", slug: "fuel-cans", description: "Канистры для бензина и дизеля (RotopaX, FuelpaX)" },
      { id: "sub-water-cans", name: "Канистры для воды", slug: "water-cans", description: "Канистры для питьевой воды" },
      { id: "sub-def-cans", name: "DEF канистры", slug: "def-cans", description: "Канистры для мочевины DEF" },
      { id: "sub-mounts", name: "Крепления", slug: "mounts", description: "Крепления для канистр (Pack Mount, Extension)" },
      { id: "sub-traction-boards", name: "Сэнд-траки", slug: "traction-boards", description: "Сэнд-траки и трекшн-борды (MAXTRAX)" },
      { id: "sub-expedition-accessories", name: "Аксессуары экспедиции", slug: "expedition-accessories", description: "Спауты, переходники и прочее" },
    ],
  },
];

// ─── Product Brands ─────────────────────────────────────────────────────────

export interface ProductBrandConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export const PRODUCT_BRANDS: ProductBrandConfig[] = [
  { id: "pb-fox", name: "FOX", slug: "fox", description: "Премиальные амортизаторы и подвески для бездорожья" },
  { id: "pb-king", name: "King Shocks", slug: "king-shocks", description: "Гоночные амортизаторы ручной сборки" },
  { id: "pb-icon", name: "ICON Vehicle Dynamics", slug: "icon", description: "Высокопроизводительные подвески для внедорожников" },
  { id: "pb-bilstein", name: "Bilstein", slug: "bilstein", description: "Немецкие амортизаторы с мировой репутацией" },
  { id: "pb-baja-designs", name: "Baja Designs", slug: "baja-designs", description: "Профессиональный внедорожный свет" },
  { id: "pb-kc", name: "KC HiLiTES", slug: "kc-hilites", description: "Легендарные внедорожные фонари с 1970 года" },
  { id: "pb-rigid", name: "Rigid Industries", slug: "rigid-industries", description: "Передовые LED решения для бездорожья" },
  { id: "pb-diode", name: "Diode Dynamics", slug: "diode-dynamics", description: "Инновационный автосвет и LED системы" },
  { id: "pb-rotopax", name: "RotopaX", slug: "rotopax", description: "Модульные канистры и экспедиционное снаряжение" },
  { id: "pb-maxtrax", name: "MAXTRAX", slug: "maxtrax", description: "Австралийские сэнд-траки премиум-класса" },
  { id: "pb-factor55", name: "Factor 55", slug: "factor-55", description: "Профессиональное оборудование для лебёдки и эвакуации" },
];

// ─── Mapping helpers ────────────────────────────────────────────────────────

/** Map spreadsheet brand name to product brand slug */
export function mapProductBrandSlug(brandName: string): string {
  const map: Record<string, string> = {
    "fox": "fox",
    "king shocks": "king-shocks",
    "king": "king-shocks",
    "icon": "icon",
    "icon vehicle dynamics": "icon",
    "bilstein": "bilstein",
    "baja designs": "baja-designs",
    "kc hilites": "kc-hilites",
    "kc": "kc-hilites",
    "rigid industries": "rigid-industries",
    "rigid": "rigid-industries",
    "diode dynamics": "diode-dynamics",
    "rotopax": "rotopax",
    "fuelmax": "rotopax",
    "maxtrax": "maxtrax",
    "factor 55": "factor-55",
    "factor55": "factor-55",
  };
  return map[brandName.toLowerCase().trim()] || brandName.toLowerCase().replace(/\s+/g, "-");
}

/** Map spreadsheet vehicle brand name to brand slug */
export function mapVehicleBrandSlug(brandName: string): string {
  const map: Record<string, string> = {
    "toyota": "toyota",
    "ford": "ford",
    "jeep": "jeep",
    "dodge": "dodge",
    "ram": "dodge",
    "chevrolet": "chevrolet",
    "chevy": "chevrolet",
    "chevrolet/gmc": "chevrolet",
    "gmc": "gmc",
    "cadillac": "cadillac",
  };
  return map[brandName.toLowerCase().trim()] || brandName.toLowerCase().trim();
}

/** Map spreadsheet vehicle model name to model slug */
export function mapVehicleModelSlug(brandSlug: string, modelName: string): string | null {
  const name = modelName.toLowerCase().trim();

  const map: Record<string, Record<string, string>> = {
    toyota: {
      "tacoma": "toyota-tacoma",
      "4runner": "toyota-4runner",
      "tundra": "toyota-tundra",
      "fj cruiser": "toyota-fj-cruiser",
      "land cruiser": "toyota-land-cruiser",
      "land cruiser 200": "toyota-land-cruiser",
      "land cruiser 250": "toyota-land-cruiser",
      "land cruiser 300": "toyota-land-cruiser",
      "land cruiser 250 / 4runner": "toyota-land-cruiser",
    },
    ford: {
      "raptor": "ford-raptor",
      "f-150": "ford-f150",
      "f-150 raptor": "ford-raptor",
      "f150": "ford-f150",
      "bronco": "ford-bronco",
      "ranger": "ford-ranger",
    },
    jeep: {
      "wrangler jk": "jeep-wrangler-jk",
      "wrangler jl": "jeep-wrangler-jl",
      "gladiator jt": "jeep-gladiator",
      "gladiator": "jeep-gladiator",
    },
    dodge: {
      "ram 1500": "dodge-ram",
      "ram": "dodge-ram",
    },
    chevrolet: {
      "silverado": "chevrolet-silverado",
      "silverado 1500": "chevrolet-silverado",
    },
    gmc: {
      "sierra": "gmc-sierra",
      "sierra 1500": "gmc-sierra",
    },
    cadillac: {
      "escalade": "cadillac-escalade",
    },
  };

  return map[brandSlug]?.[name] || null;
}

/** Map suspension type to subcategory */
export function mapSuspensionSubcategory(name: string, position: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("bypass") || lower.includes("internal bypass")) return "bypass-shocks";
  if (lower.includes("coil-over") || lower.includes("coilover")) return "coilovers";
  if (lower.includes("kit") || lower.includes("комплект")) return "lift-kits";
  if (lower.includes("uca") || lower.includes("control arm") || lower.includes("рычаг")) return "control-arms";
  // Default to shocks for rear, coilovers for front
  if (position.toLowerCase().includes("зад")) return "shocks";
  return "coilovers";
}

/** Map lighting row to subcategory */
export function mapLightingSubcategory(type: string, family: string): string {
  const t = type.toLowerCase();
  if (t.includes("провод") || t.includes("линза") || t.includes("крепление") || t.includes("защита")) {
    return "light-accessories";
  }
  const f = family.toLowerCase();
  if (f.includes("bar") || f.includes("e-series") || f.includes("sr-series") || f.includes("rds")) return "light-bars";
  return "led-pods";
}

/** Map storage row to subcategory */
export function mapStorageSubcategory(type: string, series: string): string {
  const s = series.toLowerCase();
  const t = type.toLowerCase();

  if (s.includes("бензин") || s.includes("fuel") || s.includes("gasoline")) return "fuel-cans";
  if (s.includes("вода") || s.includes("water")) return "water-cans";
  if (s.includes("def")) return "def-cans";
  if (t.includes("крепление") || s.includes("mount") || s.includes("extension")) return "mounts";
  if (s.includes("rototrax") || s.includes("maxtrax") || s.includes("traction")) return "traction-boards";
  if (t.includes("аксессуар") || s.includes("спаут") || s.includes("spout")) return "expedition-accessories";
  return "expedition-accessories";
}

/** Map recovery row to subcategory */
export function mapRecoverySubcategory(type: string, series: string): string {
  const t = type.toLowerCase();
  const s = series.toLowerCase();

  if (t.includes("shackle mount") || s.includes("ultrahook") || s.includes("flatlink") || s.includes("prolink")) return "shackle-mounts";
  if (t.includes("hitch") || s.includes("hitchlink")) return "hitch-recovery";
  if (t.includes("soft shackle") || s.includes("soft shackle")) return "soft-shackles";
  if (t.includes("kinetic") || s.includes("kinetic")) return "kinetic-ropes";
  return "recovery-accessories";
}

// ─── Price parsing ──────────────────────────────────────────────────────────

export function parsePrice(priceStr: string): { price: number | null; priceType: "fixed" | "on_request" } {
  if (!priceStr || priceStr === "—" || priceStr.toLowerCase().includes("уточнить")) {
    return { price: null, priceType: "on_request" };
  }

  // Remove currency symbols, "от", "~", "$" etc
  const cleaned = priceStr
    .replace(/[~от$,]/gi, "")
    .replace(/\s/g, "")
    .trim();

  // Handle ranges like "$700–$900" - take the first number
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    return { price: parseFloat(match[1]), priceType: "fixed" };
  }

  return { price: null, priceType: "on_request" };
}

// ─── Year parsing ───────────────────────────────────────────────────────────

export function parseYears(yearsStr: string): { yearFrom: number | null; yearTo: number | null } {
  if (!yearsStr) return { yearFrom: null, yearTo: null };

  // "2024+" format
  const plusMatch = yearsStr.match(/(\d{4})\+/);
  if (plusMatch) {
    return { yearFrom: parseInt(plusMatch[1]), yearTo: null };
  }

  // "2005–2023" or "2005-2023" format
  const rangeMatch = yearsStr.match(/(\d{4})[–-](\d{4})/);
  if (rangeMatch) {
    return { yearFrom: parseInt(rangeMatch[1]), yearTo: parseInt(rangeMatch[2]) };
  }

  // Single year
  const singleMatch = yearsStr.match(/(\d{4})/);
  if (singleMatch) {
    return { yearFrom: parseInt(singleMatch[1]), yearTo: null };
  }

  return { yearFrom: null, yearTo: null };
}

// ─── Slug generation ────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-+|-+$/g, "");
}
