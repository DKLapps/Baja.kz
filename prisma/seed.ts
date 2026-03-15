import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://dauletkydrali@localhost:5432/autoparts4x4";

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clear all existing data in reverse dependency order
  await prisma.productAttribute.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productCompatibility.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.productBrand.deleteMany();
  await prisma.generation.deleteMany();
  await prisma.model.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.seoLandingPage.deleteMany();

  console.log("Cleared existing data.");

  // ─── Brands ───────────────────────────────────────────────────────────────────
  const ford = await prisma.brand.create({
    data: {
      id: "brand-ford",
      name: "Ford",
      slug: "ford",
      description: "Американский автопроизводитель, известный своими пикапами и внедорожниками.",
      isPublished: true,
    },
  });

  const toyota = await prisma.brand.create({
    data: {
      id: "brand-toyota",
      name: "Toyota",
      slug: "toyota",
      description: "Японский автопроизводитель, лидер в производстве надёжных внедорожников.",
      isPublished: true,
    },
  });

  const dodge = await prisma.brand.create({
    data: {
      id: "brand-dodge",
      name: "Dodge",
      slug: "dodge",
      description: "Американский бренд, известный мощными пикапами и маслкарами.",
      isPublished: true,
    },
  });

  const chevrolet = await prisma.brand.create({
    data: {
      id: "brand-chevrolet",
      name: "Chevrolet",
      slug: "chevrolet",
      description: "Один из крупнейших автопроизводителей США с широкой линейкой внедорожников.",
      isPublished: true,
    },
  });

  const cadillac = await prisma.brand.create({
    data: {
      id: "brand-cadillac",
      name: "Cadillac",
      slug: "cadillac",
      description: "Премиальный американский бренд, известный роскошными внедорожниками.",
      isPublished: true,
    },
  });

  // ─── Models ───────────────────────────────────────────────────────────────────
  const fordRaptor = await prisma.model.create({
    data: {
      id: "model-ford-raptor",
      brandId: ford.id,
      name: "Raptor",
      slug: "ford-raptor",
      displayName: "Ford Raptor",
      shortDescription: "Высокопроизводительный внедорожный пикап Ford",
      yearFrom: 2010,
      isPublished: true,
    },
  });

  const fordBronco = await prisma.model.create({
    data: {
      id: "model-ford-bronco",
      brandId: ford.id,
      name: "Bronco",
      slug: "ford-bronco",
      displayName: "Ford Bronco",
      shortDescription: "Легендарный внедорожник Ford, возрождённый в 2021 году",
      yearFrom: 2021,
      isPublished: true,
    },
  });

  const toyotaTacoma = await prisma.model.create({
    data: {
      id: "model-toyota-tacoma",
      brandId: toyota.id,
      name: "Tacoma",
      slug: "toyota-tacoma",
      displayName: "Toyota Tacoma",
      shortDescription: "Среднеразмерный пикап Toyota, популярный для бездорожья",
      yearFrom: 2016,
      isPublished: true,
    },
  });

  const toyota4Runner = await prisma.model.create({
    data: {
      id: "model-toyota-4runner",
      brandId: toyota.id,
      name: "4Runner",
      slug: "toyota-4runner",
      displayName: "Toyota 4Runner",
      shortDescription: "Рамный внедорожник Toyota с отличной проходимостью",
      yearFrom: 2010,
      isPublished: true,
    },
  });

  const dodgeRam = await prisma.model.create({
    data: {
      id: "model-dodge-ram",
      brandId: dodge.id,
      name: "Ram 1500",
      slug: "dodge-ram",
      displayName: "Dodge Ram 1500",
      shortDescription: "Полноразмерный пикап с мощными двигателями и комфортным салоном",
      yearFrom: 2019,
      isPublished: true,
    },
  });

  const chevySilverado = await prisma.model.create({
    data: {
      id: "model-chevrolet-silverado",
      brandId: chevrolet.id,
      name: "Silverado 1500",
      slug: "chevrolet-silverado",
      displayName: "Chevrolet Silverado 1500",
      shortDescription: "Флагманский полноразмерный пикап Chevrolet",
      yearFrom: 2019,
      isPublished: true,
    },
  });

  const cadillacEscalade = await prisma.model.create({
    data: {
      id: "model-cadillac-escalade",
      brandId: cadillac.id,
      name: "Escalade",
      slug: "cadillac-escalade",
      displayName: "Cadillac Escalade",
      shortDescription: "Роскошный полноразмерный внедорожник Cadillac",
      yearFrom: 2021,
      isPublished: true,
    },
  });

  // ─── Generations ──────────────────────────────────────────────────────────────
  const raptorGen1 = await prisma.generation.create({
    data: {
      id: "gen-raptor-1",
      modelId: fordRaptor.id,
      name: "Gen 1 (2010–2014)",
      slug: "gen-1",
      yearFrom: 2010,
      yearTo: 2014,
      isPublished: true,
    },
  });

  const raptorGen2 = await prisma.generation.create({
    data: {
      id: "gen-raptor-2",
      modelId: fordRaptor.id,
      name: "Gen 2 (2017–2020)",
      slug: "gen-2",
      yearFrom: 2017,
      yearTo: 2020,
      isPublished: true,
    },
  });

  const raptorGen3 = await prisma.generation.create({
    data: {
      id: "gen-raptor-3",
      modelId: fordRaptor.id,
      name: "Gen 3 (2021+)",
      slug: "gen-3",
      yearFrom: 2021,
      isPublished: true,
    },
  });

  const broncoGen6 = await prisma.generation.create({
    data: {
      id: "gen-bronco-6",
      modelId: fordBronco.id,
      name: "Gen 6 (2021+)",
      slug: "gen-6",
      yearFrom: 2021,
      isPublished: true,
    },
  });

  const tacomaGen3 = await prisma.generation.create({
    data: {
      id: "gen-tacoma-3",
      modelId: toyotaTacoma.id,
      name: "Gen 3 (2016–2023)",
      slug: "gen-3",
      yearFrom: 2016,
      yearTo: 2023,
      isPublished: true,
    },
  });

  const tacomaGen4 = await prisma.generation.create({
    data: {
      id: "gen-tacoma-4",
      modelId: toyotaTacoma.id,
      name: "Gen 4 (2024+)",
      slug: "gen-4",
      yearFrom: 2024,
      isPublished: true,
    },
  });

  const runner5Gen5 = await prisma.generation.create({
    data: {
      id: "gen-4runner-5",
      modelId: toyota4Runner.id,
      name: "Gen 5 (2010–2024)",
      slug: "gen-5",
      yearFrom: 2010,
      yearTo: 2024,
      isPublished: true,
    },
  });

  const runner5Gen6 = await prisma.generation.create({
    data: {
      id: "gen-4runner-6",
      modelId: toyota4Runner.id,
      name: "Gen 6 (2025+)",
      slug: "gen-6",
      yearFrom: 2025,
      isPublished: true,
    },
  });

  const ramGen5 = await prisma.generation.create({
    data: {
      id: "gen-ram-5",
      modelId: dodgeRam.id,
      name: "Gen 5 (2019+)",
      slug: "gen-5",
      yearFrom: 2019,
      isPublished: true,
    },
  });

  const silveradoGen4 = await prisma.generation.create({
    data: {
      id: "gen-silverado-4",
      modelId: chevySilverado.id,
      name: "Gen 4 (2019+)",
      slug: "gen-4",
      yearFrom: 2019,
      isPublished: true,
    },
  });

  const escaladeGen5 = await prisma.generation.create({
    data: {
      id: "gen-escalade-5",
      modelId: cadillacEscalade.id,
      name: "Gen 5 (2021+)",
      slug: "gen-5",
      yearFrom: 2021,
      isPublished: true,
    },
  });

  // ─── Categories ───────────────────────────────────────────────────────────────
  const suspension = await prisma.category.create({
    data: {
      id: "cat-suspension",
      name: "Подвеска",
      slug: "suspension",
      description: "Комплектующие и системы подвески для внедорожников и пикапов. Лифт-киты, амортизаторы, рычаги и койловеры от ведущих производителей.",
      icon: "suspension",
      isPublished: true,
    },
  });

  const lighting = await prisma.category.create({
    data: {
      id: "cat-lighting",
      name: "Автосвет",
      slug: "lighting",
      description: "Светодиодные фары, световые балки, противотуманные фары и задние фонари для улучшения видимости на бездорожье и трассе.",
      icon: "lightbulb",
      isPublished: true,
    },
  });

  const accessories = await prisma.category.create({
    data: {
      id: "cat-accessories",
      name: "Аксессуары",
      slug: "accessories",
      description: "Широкий ассортимент аксессуаров для внедорожников: коврики, багажники, пороги и многое другое.",
      icon: "wrench",
      isPublished: true,
    },
  });

  // ─── Subcategories ────────────────────────────────────────────────────────────
  // Suspension
  const liftKits = await prisma.subcategory.create({
    data: {
      id: "subcat-lift-kits",
      categoryId: suspension.id,
      name: "Lift Kits",
      slug: "lift-kits",
      description: "Лифт-киты для увеличения клиренса и установки больших колёс",
      isPublished: true,
    },
  });

  const shocks = await prisma.subcategory.create({
    data: {
      id: "subcat-shocks",
      categoryId: suspension.id,
      name: "Амортизаторы",
      slug: "shocks",
      description: "Высокопроизводительные амортизаторы для бездорожья и повседневной езды",
      isPublished: true,
    },
  });

  const controlArms = await prisma.subcategory.create({
    data: {
      id: "subcat-control-arms",
      categoryId: suspension.id,
      name: "Рычаги",
      slug: "control-arms",
      description: "Усиленные рычаги подвески для лифтованных автомобилей",
      isPublished: true,
    },
  });

  const coilovers = await prisma.subcategory.create({
    data: {
      id: "subcat-coilovers",
      categoryId: suspension.id,
      name: "Койловеры",
      slug: "coilovers",
      description: "Регулируемые койловеры для точной настройки подвески",
      isPublished: true,
    },
  });

  // Lighting
  const headlights = await prisma.subcategory.create({
    data: {
      id: "subcat-headlights",
      categoryId: lighting.id,
      name: "Фары",
      slug: "headlights",
      description: "Светодиодные и ксеноновые фары для улучшенного освещения дороги",
      isPublished: true,
    },
  });

  const taillights = await prisma.subcategory.create({
    data: {
      id: "subcat-taillights",
      categoryId: lighting.id,
      name: "Задние фонари",
      slug: "taillights",
      description: "Стильные задние фонари с современной LED-технологией",
      isPublished: true,
    },
  });

  const lightBars = await prisma.subcategory.create({
    data: {
      id: "subcat-light-bars",
      categoryId: lighting.id,
      name: "Световые балки",
      slug: "light-bars",
      description: "Мощные световые балки для экстремального бездорожья",
      isPublished: true,
    },
  });

  const fogLights = await prisma.subcategory.create({
    data: {
      id: "subcat-fog-lights",
      categoryId: lighting.id,
      name: "Противотуманные фары",
      slug: "fog-lights",
      description: "Противотуманные фары для улучшенной видимости в плохую погоду",
      isPublished: true,
    },
  });

  // Accessories
  const floorMats = await prisma.subcategory.create({
    data: {
      id: "subcat-floor-mats",
      categoryId: accessories.id,
      name: "Коврики",
      slug: "floor-mats",
      description: "Резиновые и текстильные коврики для защиты салона",
      isPublished: true,
    },
  });

  const roofRacks = await prisma.subcategory.create({
    data: {
      id: "subcat-roof-racks",
      categoryId: accessories.id,
      name: "Багажники на крышу",
      slug: "roof-racks",
      description: "Багажные системы на крышу для перевозки снаряжения",
      isPublished: true,
    },
  });

  const sideSteps = await prisma.subcategory.create({
    data: {
      id: "subcat-side-steps",
      categoryId: accessories.id,
      name: "Пороги",
      slug: "side-steps",
      description: "Боковые подножки и пороги для удобной посадки в автомобиль",
      isPublished: true,
    },
  });

  const bedAccessories = await prisma.subcategory.create({
    data: {
      id: "subcat-bed-accessories",
      categoryId: accessories.id,
      name: "Аксессуары для кузова",
      slug: "bed-accessories",
      description: "Крышки, вкладыши и органайзеры для грузового отсека пикапа",
      isPublished: true,
    },
  });

  const interiorAccessories = await prisma.subcategory.create({
    data: {
      id: "subcat-interior-accessories",
      categoryId: accessories.id,
      name: "Аксессуары для салона",
      slug: "interior-accessories",
      description: "Аксессуары для интерьера: органайзеры, держатели и декоративные элементы",
      isPublished: true,
    },
  });

  // ─── Product Brands ───────────────────────────────────────────────────────────
  const fox = await prisma.productBrand.create({
    data: {
      id: "pbrand-fox",
      name: "FOX",
      slug: "fox",
      description: "Мировой лидер в производстве высокопроизводительных амортизаторов и подвески",
      isPublished: true,
    },
  });

  const kingShocks = await prisma.productBrand.create({
    data: {
      id: "pbrand-king-shocks",
      name: "King Shocks",
      slug: "king-shocks",
      description: "Премиальные амортизаторы ручной сборки для гонок и бездорожья",
      isPublished: true,
    },
  });

  const bajaDesigns = await prisma.productBrand.create({
    data: {
      id: "pbrand-baja-designs",
      name: "Baja Designs",
      slug: "baja-designs",
      description: "Инновационные решения освещения для бездорожья и автоспорта",
      isPublished: true,
    },
  });

  const rigidIndustries = await prisma.productBrand.create({
    data: {
      id: "pbrand-rigid-industries",
      name: "Rigid Industries",
      slug: "rigid-industries",
      description: "Ведущий производитель светодиодного освещения для внедорожников",
      isPublished: true,
    },
  });

  const roughCountry = await prisma.productBrand.create({
    data: {
      id: "pbrand-rough-country",
      name: "Rough Country",
      slug: "rough-country",
      description: "Доступные и надёжные решения для лифта и тюнинга подвески",
      isPublished: true,
    },
  });

  const methodWheels = await prisma.productBrand.create({
    data: {
      id: "pbrand-method-race-wheels",
      name: "Method Race Wheels",
      slug: "method-race-wheels",
      description: "Гоночные и внедорожные диски премиального качества",
      isPublished: true,
    },
  });

  // ─── Products ─────────────────────────────────────────────────────────────────

  // 1. FOX 2.5 Performance Elite Coilover — Ford Raptor
  const product1 = await prisma.product.create({
    data: {
      id: "prod-fox-coilover-raptor",
      name: "FOX 2.5 Performance Elite Coilover",
      slug: "fox-2-5-performance-elite-coilover-raptor",
      sku: "FOX-25-PE-RAPTOR",
      productBrandId: fox.id,
      categoryId: suspension.id,
      subcategoryId: coilovers.id,
      shortDescription: "Высокопроизводительные койловеры FOX 2.5 для Ford Raptor третьего поколения",
      description:
        "FOX 2.5 Performance Elite Coilover — это вершина инженерной мысли в области подвески для Ford Raptor. Эти койловеры разработаны для экстремального бездорожья и обеспечивают непревзойдённый комфорт на любых поверхностях.\n\nКойловеры оснащены запатентованной технологией Live Valve, которая автоматически адаптирует жёсткость в зависимости от условий движения. Корпус из анодированного алюминия обеспечивает долговечность и защиту от коррозии.\n\nВ комплект входят верхние и нижние крепления, а также все необходимые детали для установки. Рекомендуется профессиональная установка.",
      priceType: "fixed",
      price: 2899.99,
      currency: "USD",
      status: "preorder",
      isFeatured: true,
      isNew: true,
      originCountry: "США",
      seoTitle: "FOX 2.5 Performance Elite Coilover для Ford Raptor | AutoParts4x4",
      seoDescription: "Купить койловеры FOX 2.5 Performance Elite для Ford Raptor 2021+. Технология Live Valve, анодированный алюминий. Доставка по всему миру.",
      isPublished: true,
    },
  });

  // 2. Rigid Industries Radiance Plus 40" Light Bar
  const product2 = await prisma.product.create({
    data: {
      id: "prod-rigid-radiance-40",
      name: 'Rigid Industries Radiance Plus 40" Light Bar',
      slug: "rigid-industries-radiance-plus-40-light-bar",
      sku: "RIGID-RAD40-PLUS",
      productBrandId: rigidIndustries.id,
      categoryId: lighting.id,
      subcategoryId: lightBars.id,
      shortDescription: "Светодиодная балка Rigid Industries Radiance Plus 40 дюймов с подсветкой",
      description:
        "Rigid Industries Radiance Plus — это уникальная световая балка длиной 40 дюймов, сочетающая мощное основное освещение с настраиваемой фоновой подсветкой. Идеальное решение для тех, кто хочет выделиться на бездорожье.\n\nБалка оснащена широкоугольными светодиодами Broad Spot, обеспечивающими равномерное освещение дороги на расстоянии до 400 метров. Фоновая подсветка доступна в нескольких цветах и управляется с помощью беспроводного пульта.\n\nКорпус выполнен из литого алюминия с антибликовым чёрным покрытием. Класс защиты IP68 гарантирует работоспособность в любых погодных условиях.",
      priceType: "fixed",
      price: 649.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: true,
      isNew: false,
      originCountry: "США",
      seoTitle: 'Rigid Industries Radiance Plus 40" для Ford Raptor и Bronco | AutoParts4x4',
      seoDescription: "Световая балка Rigid Industries Radiance Plus 40 дюймов. Совместима с Ford Raptor и Ford Bronco. Доставка и установка.",
      isPublished: true,
    },
  });

  // 3. Rough Country 6" Lift Kit — Dodge Ram 1500
  const product3 = await prisma.product.create({
    data: {
      id: "prod-rc-lift-kit-ram",
      name: 'Rough Country 6" Lift Kit — Dodge Ram 1500',
      slug: "rough-country-6-lift-kit-dodge-ram-1500",
      sku: "RC-33430",
      productBrandId: roughCountry.id,
      categoryId: suspension.id,
      subcategoryId: liftKits.id,
      shortDescription: "Полный лифт-кит 6 дюймов для Dodge Ram 1500 от Rough Country",
      description:
        'Rough Country 6" Lift Kit — это комплексное решение для увеличения клиренса вашего Dodge Ram 1500. Кит позволяет установить колёса до 37 дюймов и значительно улучшает внедорожные характеристики автомобиля.\n\nВ комплект входят: передние и задние пружины, амортизаторы N3, кронштейны переноса, рулевые тяги, тормозные шланги увеличенной длины и вся необходимая крепёжная арматура.\n\nВсе компоненты изготовлены из высокопрочной стали с порошковым покрытием. Кит разработан для сохранения заводских углов установки колёс и комфорта езды.',
      priceType: "on_request",
      status: "preorder",
      isFeatured: false,
      isNew: true,
      originCountry: "США",
      seoTitle: 'Rough Country 6" Lift Kit для Dodge Ram 1500 | AutoParts4x4',
      seoDescription: "Лифт-кит Rough Country 6 дюймов для Dodge Ram 1500 2019+. Полный комплект для установки. Запрос цены.",
      isPublished: true,
    },
  });

  // 4. Baja Designs Squadron Pro LED Fog Lights — Ford Bronco
  const product4 = await prisma.product.create({
    data: {
      id: "prod-baja-squadron-bronco",
      name: "Baja Designs Squadron Pro LED Fog Lights",
      slug: "baja-designs-squadron-pro-led-fog-lights-bronco",
      sku: "BD-447815",
      productBrandId: bajaDesigns.id,
      categoryId: lighting.id,
      subcategoryId: fogLights.id,
      shortDescription: "Светодиодные противотуманные фары Baja Designs Squadron Pro для Ford Bronco",
      description:
        "Baja Designs Squadron Pro — компактные, но невероятно мощные LED-противотуманные фары, специально разработанные для Ford Bronco 2021+. Каждая фара выдаёт 4900 люмен, обеспечивая превосходную видимость в тумане, дожде и снеге.\n\nФары оснащены запатентованными линзами ClearWater с технологией управления температурой. Комплект включает кронштейны для установки в штатные посадочные места Ford Bronco без доработок.\n\nСертификация IP69K подтверждает полную защиту от пыли и воды. Гарантия производителя — без ограничения срока.",
      priceType: "fixed",
      price: 449.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "США",
      seoTitle: "Baja Designs Squadron Pro для Ford Bronco | AutoParts4x4",
      seoDescription: "Противотуманные фары Baja Designs Squadron Pro LED для Ford Bronco 2021+. 4900 люмен, IP69K. Купить с доставкой.",
      isPublished: true,
    },
  });

  // 5. King Shocks 2.5 Performance Series — Toyota Tacoma
  const product5 = await prisma.product.create({
    data: {
      id: "prod-king-shocks-tacoma",
      name: "King Shocks 2.5 Performance Series",
      slug: "king-shocks-2-5-performance-series-tacoma",
      sku: "KING-25-TAC-PS",
      productBrandId: kingShocks.id,
      categoryId: suspension.id,
      subcategoryId: shocks.id,
      shortDescription: "Амортизаторы King Shocks 2.5 для Toyota Tacoma с выносными резервуарами",
      description:
        "King Shocks 2.5 Performance Series — амортизаторы ручной сборки, созданные для Toyota Tacoma. Каждый амортизатор проходит индивидуальную настройку на динамометрическом стенде, что гарантирует идеальную работу подвески.\n\nВыносные резервуары увеличенного объёма обеспечивают стабильную работу даже при длительных нагрузках на бездорожье. Корпус из нержавеющей стали и уплотнения военного класса обеспечивают надёжность в самых суровых условиях.\n\nКомплект из 4 амортизаторов с выносными резервуарами и кронштейнами. Подходят для стоковой и лифтованной подвески (до 3 дюймов).",
      priceType: "fixed",
      price: 1899.99,
      currency: "USD",
      status: "preorder",
      isFeatured: true,
      isNew: false,
      originCountry: "США",
      seoTitle: "King Shocks 2.5 Performance для Toyota Tacoma | AutoParts4x4",
      seoDescription: "Амортизаторы King Shocks 2.5 с выносными резервуарами для Toyota Tacoma 2016+. Ручная сборка, индивидуальная настройка.",
      isPublished: true,
    },
  });

  // 6. FOX 2.0 Performance Series IFP — Toyota 4Runner
  const product6 = await prisma.product.create({
    data: {
      id: "prod-fox-ifp-4runner",
      name: "FOX 2.0 Performance Series IFP",
      slug: "fox-2-0-performance-series-ifp-4runner",
      sku: "FOX-20-IFP-4RUN",
      productBrandId: fox.id,
      categoryId: suspension.id,
      subcategoryId: shocks.id,
      shortDescription: "Амортизаторы FOX 2.0 IFP для Toyota 4Runner пятого и шестого поколений",
      description:
        "FOX 2.0 Performance Series IFP — амортизаторы с внутренним плавающим поршнем, разработанные специально для Toyota 4Runner. Технология IFP отделяет масло от газа, обеспечивая стабильную и предсказуемую работу подвески.\n\nКорпус диаметром 2.0 дюйма выполнен из алюминия с твёрдым анодированием. Штоки с хромированным покрытием обеспечивают минимальное трение и долгий срок службы.\n\nИдеальное решение для ежедневной езды с возможностью уверенного бездорожья. Устанавливается в штатные места без доработок.",
      priceType: "fixed",
      price: 899.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "США",
      seoTitle: "FOX 2.0 IFP амортизаторы для Toyota 4Runner | AutoParts4x4",
      seoDescription: "Амортизаторы FOX 2.0 Performance Series IFP для Toyota 4Runner. Технология IFP, алюминиевый корпус. Доставка по миру.",
      isPublished: true,
    },
  });

  // 7. Rough Country LED Headlights — Chevrolet Silverado
  const product7 = await prisma.product.create({
    data: {
      id: "prod-rc-headlights-silverado",
      name: "Rough Country LED Headlights — Chevrolet Silverado",
      slug: "rough-country-led-headlights-chevrolet-silverado",
      sku: "RC-LED-SIL-1500",
      productBrandId: roughCountry.id,
      categoryId: lighting.id,
      subcategoryId: headlights.id,
      shortDescription: "Полнодиодные фары Rough Country для Chevrolet Silverado 1500",
      description:
        "Полностью светодиодные фары Rough Country для Chevrolet Silverado 1500 четвёртого поколения. Яркие LED-модули ближнего и дальнего света обеспечивают видимость, значительно превышающую штатные галогеновые фары.\n\nДинамические LED-поворотники и фирменная дневная ходовая полоса придают автомобилю современный и агрессивный вид. Корпус из ударопрочного поликарбоната с защитой от UV-излучения.\n\nУстановка Plug-and-Play — подключение к штатной проводке без модификаций. В комплекте левая и правая фары с полным набором крепежа.",
      priceType: "fixed",
      price: 799.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: true,
      originCountry: "Китай",
      seoTitle: "LED фары Rough Country для Chevrolet Silverado 1500 | AutoParts4x4",
      seoDescription: "Светодиодные фары Rough Country для Chevrolet Silverado 1500 2019+. Plug-and-Play установка. Купить с доставкой.",
      isPublished: true,
    },
  });

  // 8. Method Race Wheels MR305 NV — Universal (Ford Raptor, Bronco)
  const product8 = await prisma.product.create({
    data: {
      id: "prod-method-mr305-nv",
      name: "Method Race Wheels MR305 NV 17x8.5",
      slug: "method-race-wheels-mr305-nv-17x85",
      sku: "MRW-305-17085",
      productBrandId: methodWheels.id,
      categoryId: accessories.id,
      subcategoryId: interiorAccessories.id, // Closest match, but really wheels
      shortDescription: "Внедорожные диски Method MR305 NV размером 17x8.5 для Ford Raptor и Bronco",
      description:
        "Method Race Wheels MR305 NV — легендарные внедорожные диски, проверенные в гонках Baja 1000 и King of the Hammers. Размер 17x8.5 с вылетом 0 мм идеально подходит для Ford Raptor и Ford Bronco.\n\nДиски изготовлены методом низкого давления из сплава A356, прошли термообработку T6 для максимальной прочности. Фирменная система Street Lock с бидлоком обеспечивает надёжное удержание шины при низком давлении.\n\nНагрузка до 1134 кг на диск. Финишное покрытие — матовый чёрный с защитой от коррозии. Продаются поштучно.",
      priceType: "fixed",
      price: 349.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: true,
      isNew: false,
      originCountry: "США",
      seoTitle: "Method MR305 NV 17x8.5 для Ford Raptor и Bronco | AutoParts4x4",
      seoDescription: "Диски Method Race Wheels MR305 NV 17x8.5 для Ford Raptor и Ford Bronco. Проверены в Baja 1000. Купить с доставкой.",
      isPublished: true,
    },
  });

  // 9. Baja Designs OnX6+ 50" Light Bar — Chevrolet Silverado
  const product9 = await prisma.product.create({
    data: {
      id: "prod-baja-onx6-50",
      name: 'Baja Designs OnX6+ 50" Driving/Combo Light Bar',
      slug: "baja-designs-onx6-plus-50-light-bar",
      sku: "BD-ONX6-50-DC",
      productBrandId: bajaDesigns.id,
      categoryId: lighting.id,
      subcategoryId: lightBars.id,
      shortDescription: "Мощная световая балка Baja Designs OnX6+ длиной 50 дюймов",
      description:
        "Baja Designs OnX6+ — флагманская световая балка длиной 50 дюймов с комбинированной оптикой Driving/Combo. Обеспечивает невероятную дальность освещения до 700 метров благодаря запатентованной технологии высокоэффективных линз.\n\nКаждый светодиодный модуль Cree XHP70.2 выдаёт максимальную яркость при минимальном энергопотреблении. Общий световой поток балки — 43 080 люмен.\n\nКорпус из экструдированного алюминия с интегрированным теплоотводом. Класс защиты IP69K, пожизненная гарантия производителя.",
      priceType: "fixed",
      price: 1799.99,
      currency: "USD",
      status: "preorder",
      isFeatured: true,
      isNew: true,
      originCountry: "США",
      seoTitle: 'Baja Designs OnX6+ 50" световая балка | AutoParts4x4',
      seoDescription: "Световая балка Baja Designs OnX6+ 50 дюймов. 43080 люмен, IP69K, пожизненная гарантия. Купить с доставкой.",
      isPublished: true,
    },
  });

  // 10. Rough Country Side Steps — Cadillac Escalade
  const product10 = await prisma.product.create({
    data: {
      id: "prod-rc-side-steps-escalade",
      name: "Rough Country HD2 Running Boards — Cadillac Escalade",
      slug: "rough-country-hd2-running-boards-cadillac-escalade",
      sku: "RC-SRB151677",
      productBrandId: roughCountry.id,
      categoryId: accessories.id,
      subcategoryId: sideSteps.id,
      shortDescription: "Подножки Rough Country HD2 для Cadillac Escalade пятого поколения",
      description:
        "Rough Country HD2 Running Boards — прочные и стильные подножки для Cadillac Escalade 2021+. Широкая ступенька шириной 5 дюймов с нескользящим покрытием обеспечивает удобную посадку в автомобиль.\n\nКонструкция из высокопрочной стали с порошковым покрытием Gloss Black. Выдерживают нагрузку до 350 кг. Устанавливаются на штатные крепления без сверления.\n\nВ комплекте: левая и правая подножки, крепёжные кронштейны и вся необходимая фурнитура. Пошаговая инструкция по установке прилагается.",
      priceType: "fixed",
      price: 549.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "Китай",
      seoTitle: "Подножки Rough Country HD2 для Cadillac Escalade | AutoParts4x4",
      seoDescription: "Подножки Rough Country HD2 для Cadillac Escalade 2021+. Сталь, порошковое покрытие, установка без сверления.",
      isPublished: true,
    },
  });

  // 11. FOX 2.5 Factory Race Series — Chevrolet Silverado
  const product11 = await prisma.product.create({
    data: {
      id: "prod-fox-factory-silverado",
      name: "FOX 2.5 Factory Race Series Coilover — Chevrolet Silverado",
      slug: "fox-2-5-factory-race-series-coilover-silverado",
      sku: "FOX-25-FRS-SIL",
      productBrandId: fox.id,
      categoryId: suspension.id,
      subcategoryId: coilovers.id,
      shortDescription: "Гоночные койловеры FOX 2.5 Factory Race для Chevrolet Silverado 1500",
      description:
        "FOX 2.5 Factory Race Series — профессиональные койловеры для Chevrolet Silverado 1500, разработанные на основе гоночных технологий. Каждый амортизатор оснащён DSC (Dual Speed Compression) регулировкой для точной настройки поведения подвески.\n\nКорпус диаметром 2.5 дюйма из анодированного алюминия 6061-T6 с выносным резервуаром обеспечивает увеличенный объём масла и стабильную работу при высоких нагрузках.\n\nИдеально для владельцев, которым нужна подвеска гоночного уровня для ежедневного использования и бездорожья.",
      priceType: "fixed",
      price: 2499.99,
      currency: "USD",
      status: "preorder",
      isFeatured: false,
      isNew: true,
      originCountry: "США",
      seoTitle: "FOX 2.5 Factory Race Series для Silverado | AutoParts4x4",
      seoDescription: "Койловеры FOX 2.5 Factory Race Series для Chevrolet Silverado 1500. DSC регулировка, выносной резервуар.",
      isPublished: true,
    },
  });

  // 12. Rigid Industries SR-Series Pro 20" — Toyota 4Runner
  const product12 = await prisma.product.create({
    data: {
      id: "prod-rigid-sr-pro-20",
      name: 'Rigid Industries SR-Series Pro 20" Spot/Flood Combo',
      slug: "rigid-industries-sr-series-pro-20-4runner",
      sku: "RIGID-SR20-PRO",
      productBrandId: rigidIndustries.id,
      categoryId: lighting.id,
      subcategoryId: lightBars.id,
      shortDescription: "Компактная световая балка Rigid SR-Series Pro 20 дюймов для Toyota 4Runner",
      description:
        "Rigid Industries SR-Series Pro 20\" — компактная и мощная световая балка с комбинированной оптикой Spot/Flood. Низкий профиль позволяет установить балку за решёткой радиатора Toyota 4Runner без потери аэродинамики.\n\nТехнология Specter Optics обеспечивает на 14% больше света по сравнению с предыдущим поколением. Общий световой поток — 15 264 люмен при потребляемой мощности всего 132 Вт.\n\nАлюминиевый корпус с чёрным анодированием, поликарбонатная линза с защитой от ударов. Класс защиты IP68. Пожизненная гарантия.",
      priceType: "fixed",
      price: 549.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "США",
      seoTitle: 'Rigid SR-Series Pro 20" для Toyota 4Runner | AutoParts4x4',
      seoDescription: "Световая балка Rigid Industries SR-Series Pro 20 дюймов для Toyota 4Runner. 15264 люмен, IP68.",
      isPublished: true,
    },
  });

  // 13. Rough Country Floor Mats — Ford Raptor
  const product13 = await prisma.product.create({
    data: {
      id: "prod-rc-floor-mats-raptor",
      name: "Rough Country Heavy Duty Floor Mats — Ford Raptor",
      slug: "rough-country-heavy-duty-floor-mats-ford-raptor",
      sku: "RC-FM-RAP-SET",
      productBrandId: roughCountry.id,
      categoryId: accessories.id,
      subcategoryId: floorMats.id,
      shortDescription: "Усиленные резиновые коврики Rough Country для Ford Raptor",
      description:
        "Rough Country Heavy Duty Floor Mats — полный комплект резиновых ковриков для Ford Raptor, обеспечивающих максимальную защиту салона от грязи, воды и снега. Глубокие каналы эффективно отводят влагу.\n\nКоврики изготовлены из термополиолефина (TPO) — материала, устойчивого к химикатам, UV-излучению и экстремальным температурам. Точная подгонка под контуры пола Ford Raptor.\n\nВ комплекте: два передних коврика и один задний цельный коврик. Антискользящая нижняя поверхность препятствует смещению.",
      priceType: "fixed",
      price: 149.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "Китай",
      seoTitle: "Коврики Rough Country для Ford Raptor | AutoParts4x4",
      seoDescription: "Резиновые коврики Rough Country Heavy Duty для Ford Raptor. Полный комплект, TPO-материал, точная подгонка.",
      isPublished: true,
    },
  });

  // 14. Rough Country Roof Rack — Toyota Tacoma
  const product14 = await prisma.product.create({
    data: {
      id: "prod-rc-roof-rack-tacoma",
      name: "Rough Country Roof Rack System — Toyota Tacoma",
      slug: "rough-country-roof-rack-system-toyota-tacoma",
      sku: "RC-RR-TAC-73106",
      productBrandId: roughCountry.id,
      categoryId: accessories.id,
      subcategoryId: roofRacks.id,
      shortDescription: "Модульный багажник на крышу Rough Country для Toyota Tacoma",
      description:
        "Rough Country Roof Rack System — полноразмерный модульный багажник на крышу для Toyota Tacoma. Прочная стальная конструкция с порошковым покрытием выдерживает нагрузку до 75 кг в динамике и до 300 кг в статике.\n\nПлатформа оснащена встроенными креплениями для световых балок, антенн и другого оборудования. Сетка с Т-образными пазами позволяет крепить любые аксессуары в любом месте платформы.\n\nУстановка на штатные точки крепления без сверления. Аэродинамический профиль минимизирует шум ветра на высоких скоростях.",
      priceType: "fixed",
      price: 699.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: true,
      originCountry: "Китай",
      seoTitle: "Багажник на крышу Rough Country для Toyota Tacoma | AutoParts4x4",
      seoDescription: "Модульный багажник Rough Country для Toyota Tacoma. Стальная конструкция, нагрузка до 300 кг, установка без сверления.",
      isPublished: true,
    },
  });

  // 15. King Shocks 2.5 OEM Performance — Dodge Ram
  const product15 = await prisma.product.create({
    data: {
      id: "prod-king-oem-ram",
      name: "King Shocks 2.5 OEM Performance Series — Dodge Ram 1500",
      slug: "king-shocks-2-5-oem-performance-dodge-ram-1500",
      sku: "KING-25-OEM-RAM",
      productBrandId: kingShocks.id,
      categoryId: suspension.id,
      subcategoryId: shocks.id,
      shortDescription: "Амортизаторы King Shocks 2.5 OEM Performance для Dodge Ram 1500",
      description:
        "King Shocks 2.5 OEM Performance Series — амортизаторы, созданные для прямой замены штатных амортизаторов Dodge Ram 1500. Увеличенный диаметр корпуса 2.5 дюйма обеспечивает больший объём масла и лучший теплоотвод.\n\nКаждый амортизатор собирается вручную в Калифорнии и настраивается на динамометрическом стенде. Выносные резервуары с регулятором давления позволяют точно настроить характеристики подвески.\n\nКомплект из 4 амортизаторов. Подходят для стоковой высоты и лифта до 4 дюймов. Пожизненная гарантия производителя.",
      priceType: "fixed",
      price: 2199.99,
      currency: "USD",
      status: "preorder",
      isFeatured: false,
      isNew: false,
      originCountry: "США",
      seoTitle: "King Shocks 2.5 OEM Performance для Dodge Ram 1500 | AutoParts4x4",
      seoDescription: "Амортизаторы King Shocks 2.5 OEM Performance для Dodge Ram 1500. Ручная сборка, пожизненная гарантия.",
      isPublished: true,
    },
  });

  // 16. Rough Country Bed Cover — Dodge Ram
  const product16 = await prisma.product.create({
    data: {
      id: "prod-rc-bed-cover-ram",
      name: "Rough Country Tri-Fold Soft Bed Cover — Dodge Ram 1500",
      slug: "rough-country-tri-fold-soft-bed-cover-dodge-ram",
      sku: "RC-RC44319650",
      productBrandId: roughCountry.id,
      categoryId: accessories.id,
      subcategoryId: bedAccessories.id,
      shortDescription: "Мягкая трёхсекционная крышка кузова Rough Country для Dodge Ram 1500",
      description:
        "Rough Country Tri-Fold Soft Bed Cover — складная крышка грузового отсека для Dodge Ram 1500 с кузовом 5.7 футов. Трёхсекционная конструкция позволяет быстро открыть 1/3, 2/3 или весь кузов.\n\nМатериал — прочный винил морского класса с защитой от UV-излучения и влаги. Алюминиевая рама обеспечивает жёсткость конструкции. Установка за 15 минут без инструментов.\n\nКрышка полностью складывается к кабине, освобождая 100% грузового пространства. Совместима со штатной системой крепления RAMBOX.",
      priceType: "fixed",
      price: 299.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "Китай",
      seoTitle: "Крышка кузова Rough Country для Dodge Ram 1500 | AutoParts4x4",
      seoDescription: "Мягкая трёхсекционная крышка кузова Rough Country для Dodge Ram 1500. Винил морского класса, установка без инструментов.",
      isPublished: true,
    },
  });

  // 17. Rigid Industries Taillights — Cadillac Escalade
  const product17 = await prisma.product.create({
    data: {
      id: "prod-rigid-taillights-escalade",
      name: "Rigid Industries Chase Series LED Taillights — Cadillac Escalade",
      slug: "rigid-industries-chase-series-led-taillights-escalade",
      sku: "RIGID-CHASE-ESC",
      productBrandId: rigidIndustries.id,
      categoryId: lighting.id,
      subcategoryId: taillights.id,
      shortDescription: "LED задние фонари Rigid Industries Chase Series для Cadillac Escalade",
      description:
        "Rigid Industries Chase Series — инновационные задние фонари для Cadillac Escalade с многоцветной LED-подсветкой. Каждый фонарь оснащён мощными светодиодами, обеспечивающими отличную видимость сзади.\n\nЗадние фонари выполнены в современном дизайне с плавным градиентным эффектом. Стандартные функции: стоп-сигнал, габариты, указатели поворота и задний ход.\n\nУстановка Plug-and-Play с использованием штатных разъёмов. Класс защиты IP67, гарантия производителя 3 года.",
      priceType: "fixed",
      price: 899.99,
      currency: "USD",
      status: "preorder",
      isFeatured: false,
      isNew: true,
      originCountry: "США",
      seoTitle: "LED задние фонари Rigid Industries для Cadillac Escalade | AutoParts4x4",
      seoDescription: "Задние фонари Rigid Industries Chase Series для Cadillac Escalade 2021+. LED, Plug-and-Play, IP67.",
      isPublished: true,
    },
  });

  // 18. Rough Country Control Arms — Ford Raptor
  const product18 = await prisma.product.create({
    data: {
      id: "prod-rc-control-arms-raptor",
      name: "Rough Country Forged Upper Control Arms — Ford Raptor",
      slug: "rough-country-forged-upper-control-arms-ford-raptor",
      sku: "RC-UCA-RAP-F",
      productBrandId: roughCountry.id,
      categoryId: suspension.id,
      subcategoryId: controlArms.id,
      shortDescription: "Кованые верхние рычаги Rough Country для Ford Raptor",
      description:
        "Rough Country Forged Upper Control Arms — кованые верхние рычаги подвески для Ford Raptor, разработанные для использования с лифтом от 2 до 6 дюймов. Кованый алюминий обеспечивает прочность, превышающую штатные рычаги на 60%.\n\nШарнирные соединения на основе сферических подшипников Uni-Ball обеспечивают точный ход подвески и устраняют люфты. Геометрия рычагов корректирует угол кастера для стабильного поведения на высоких скоростях.\n\nВ комплекте: левый и правый верхние рычаги, крепёж, инструкция по установке. Рекомендуется профессиональная установка с последующей регулировкой развала-схождения.",
      priceType: "fixed",
      price: 599.99,
      currency: "USD",
      status: "in_stock",
      isFeatured: false,
      isNew: false,
      originCountry: "США",
      seoTitle: "Кованые рычаги Rough Country для Ford Raptor | AutoParts4x4",
      seoDescription: "Кованые верхние рычаги Rough Country для Ford Raptor. Алюминий, Uni-Ball, для лифта 2-6 дюймов.",
      isPublished: true,
    },
  });

  console.log("Created products.");

  // ─── Product Images ───────────────────────────────────────────────────────────
  const allProducts = [
    product1, product2, product3, product4, product5, product6, product7, product8,
    product9, product10, product11, product12, product13, product14, product15,
    product16, product17, product18,
  ];

  for (const product of allProducts) {
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: `/images/products/${product.slug}.jpg`,
        alt: product.name,
        sortOrder: 0,
        isPrimary: true,
      },
    });
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: `/images/products/${product.slug}-2.jpg`,
        alt: `${product.name} — вид сбоку`,
        sortOrder: 1,
        isPrimary: false,
      },
    });
  }

  console.log("Created product images.");

  // ─── Product Compatibilities ──────────────────────────────────────────────────

  // Product 1: FOX Coilover — Ford Raptor Gen 3
  await prisma.productCompatibility.create({
    data: { productId: product1.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen3.id, yearFrom: 2021 },
  });

  // Product 2: Rigid Radiance — Ford Raptor Gen 2, Gen 3, Ford Bronco Gen 6
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product2.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen2.id, yearFrom: 2017, yearTo: 2020 },
      { productId: product2.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen3.id, yearFrom: 2021 },
      { productId: product2.id, brandId: ford.id, modelId: fordBronco.id, generationId: broncoGen6.id, yearFrom: 2021 },
    ],
  });

  // Product 3: RC Lift Kit — Dodge Ram Gen 5
  await prisma.productCompatibility.create({
    data: { productId: product3.id, brandId: dodge.id, modelId: dodgeRam.id, generationId: ramGen5.id, yearFrom: 2019 },
  });

  // Product 4: Baja Squadron — Ford Bronco Gen 6
  await prisma.productCompatibility.create({
    data: { productId: product4.id, brandId: ford.id, modelId: fordBronco.id, generationId: broncoGen6.id, yearFrom: 2021 },
  });

  // Product 5: King Shocks — Toyota Tacoma Gen 3, Gen 4
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product5.id, brandId: toyota.id, modelId: toyotaTacoma.id, generationId: tacomaGen3.id, yearFrom: 2016, yearTo: 2023 },
      { productId: product5.id, brandId: toyota.id, modelId: toyotaTacoma.id, generationId: tacomaGen4.id, yearFrom: 2024 },
    ],
  });

  // Product 6: FOX IFP — Toyota 4Runner Gen 5, Gen 6
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product6.id, brandId: toyota.id, modelId: toyota4Runner.id, generationId: runner5Gen5.id, yearFrom: 2010, yearTo: 2024 },
      { productId: product6.id, brandId: toyota.id, modelId: toyota4Runner.id, generationId: runner5Gen6.id, yearFrom: 2025 },
    ],
  });

  // Product 7: RC Headlights — Chevrolet Silverado Gen 4
  await prisma.productCompatibility.create({
    data: { productId: product7.id, brandId: chevrolet.id, modelId: chevySilverado.id, generationId: silveradoGen4.id, yearFrom: 2019 },
  });

  // Product 8: Method Wheels — Ford Raptor Gen 2+3, Ford Bronco Gen 6
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product8.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen2.id, yearFrom: 2017, yearTo: 2020 },
      { productId: product8.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen3.id, yearFrom: 2021 },
      { productId: product8.id, brandId: ford.id, modelId: fordBronco.id, generationId: broncoGen6.id, yearFrom: 2021 },
    ],
  });

  // Product 9: Baja OnX6+ — Chevrolet Silverado Gen 4, Dodge Ram Gen 5
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product9.id, brandId: chevrolet.id, modelId: chevySilverado.id, generationId: silveradoGen4.id, yearFrom: 2019 },
      { productId: product9.id, brandId: dodge.id, modelId: dodgeRam.id, generationId: ramGen5.id, yearFrom: 2019 },
    ],
  });

  // Product 10: RC Side Steps — Cadillac Escalade Gen 5
  await prisma.productCompatibility.create({
    data: { productId: product10.id, brandId: cadillac.id, modelId: cadillacEscalade.id, generationId: escaladeGen5.id, yearFrom: 2021 },
  });

  // Product 11: FOX Factory — Chevrolet Silverado Gen 4
  await prisma.productCompatibility.create({
    data: { productId: product11.id, brandId: chevrolet.id, modelId: chevySilverado.id, generationId: silveradoGen4.id, yearFrom: 2019 },
  });

  // Product 12: Rigid SR-Pro — Toyota 4Runner Gen 5, Gen 6
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product12.id, brandId: toyota.id, modelId: toyota4Runner.id, generationId: runner5Gen5.id, yearFrom: 2010, yearTo: 2024 },
      { productId: product12.id, brandId: toyota.id, modelId: toyota4Runner.id, generationId: runner5Gen6.id, yearFrom: 2025 },
    ],
  });

  // Product 13: RC Floor Mats — Ford Raptor Gen 3
  await prisma.productCompatibility.create({
    data: { productId: product13.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen3.id, yearFrom: 2021 },
  });

  // Product 14: RC Roof Rack — Toyota Tacoma Gen 3, Gen 4
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product14.id, brandId: toyota.id, modelId: toyotaTacoma.id, generationId: tacomaGen3.id, yearFrom: 2016, yearTo: 2023 },
      { productId: product14.id, brandId: toyota.id, modelId: toyotaTacoma.id, generationId: tacomaGen4.id, yearFrom: 2024 },
    ],
  });

  // Product 15: King OEM — Dodge Ram Gen 5
  await prisma.productCompatibility.create({
    data: { productId: product15.id, brandId: dodge.id, modelId: dodgeRam.id, generationId: ramGen5.id, yearFrom: 2019 },
  });

  // Product 16: RC Bed Cover — Dodge Ram Gen 5
  await prisma.productCompatibility.create({
    data: { productId: product16.id, brandId: dodge.id, modelId: dodgeRam.id, generationId: ramGen5.id, yearFrom: 2019 },
  });

  // Product 17: Rigid Taillights — Cadillac Escalade Gen 5
  await prisma.productCompatibility.create({
    data: { productId: product17.id, brandId: cadillac.id, modelId: cadillacEscalade.id, generationId: escaladeGen5.id, yearFrom: 2021 },
  });

  // Product 18: RC Control Arms — Ford Raptor Gen 2, Gen 3
  await prisma.productCompatibility.createMany({
    data: [
      { productId: product18.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen2.id, yearFrom: 2017, yearTo: 2020 },
      { productId: product18.id, brandId: ford.id, modelId: fordRaptor.id, generationId: raptorGen3.id, yearFrom: 2021 },
    ],
  });

  console.log("Created product compatibilities.");

  // ─── Product Attributes ───────────────────────────────────────────────────────
  const productAttributes: { productId: string; attrs: { name: string; value: string }[] }[] = [
    {
      productId: product1.id,
      attrs: [
        { name: "Диаметр корпуса", value: "2.5 дюйма (63.5 мм)" },
        { name: "Ход штока", value: "9.4 дюйма (239 мм)" },
        { name: "Технология", value: "Live Valve" },
        { name: "Материал корпуса", value: "Анодированный алюминий 6061-T6" },
        { name: "Вес (за шт.)", value: "8.2 кг" },
      ],
    },
    {
      productId: product2.id,
      attrs: [
        { name: "Длина", value: '40 дюймов (101.6 см)' },
        { name: "Световой поток", value: "23 680 люмен" },
        { name: "Потребляемая мощность", value: "210 Вт" },
        { name: "Класс защиты", value: "IP68" },
        { name: "Вес", value: "5.4 кг" },
      ],
    },
    {
      productId: product3.id,
      attrs: [
        { name: "Высота лифта", value: '6 дюймов (152 мм)' },
        { name: "Максимальный размер колёс", value: "37 дюймов" },
        { name: "Материал", value: "Высокопрочная сталь с порошковым покрытием" },
        { name: "Амортизаторы в комплекте", value: "Да, N3 Premium" },
      ],
    },
    {
      productId: product4.id,
      attrs: [
        { name: "Световой поток (за шт.)", value: "4 900 люмен" },
        { name: "Потребляемая мощность", value: "42 Вт" },
        { name: "Класс защиты", value: "IP69K" },
        { name: "Гарантия", value: "Без ограничения срока" },
        { name: "Вес комплекта", value: "1.8 кг" },
      ],
    },
    {
      productId: product5.id,
      attrs: [
        { name: "Диаметр корпуса", value: "2.5 дюйма (63.5 мм)" },
        { name: "Тип резервуара", value: "Выносной, увеличенного объёма" },
        { name: "Материал корпуса", value: "Нержавеющая сталь" },
        { name: "Количество в комплекте", value: "4 шт." },
        { name: "Вес комплекта", value: "32 кг" },
      ],
    },
    {
      productId: product6.id,
      attrs: [
        { name: "Диаметр корпуса", value: "2.0 дюйма (50.8 мм)" },
        { name: "Технология", value: "IFP (Internal Floating Piston)" },
        { name: "Материал корпуса", value: "Алюминий с твёрдым анодированием" },
        { name: "Вес (за шт.)", value: "3.6 кг" },
      ],
    },
    {
      productId: product7.id,
      attrs: [
        { name: "Тип ламп", value: "Full LED" },
        { name: "Материал линзы", value: "Поликарбонат с UV-защитой" },
        { name: "Установка", value: "Plug-and-Play" },
        { name: "Количество в комплекте", value: "2 шт. (левая + правая)" },
      ],
    },
    {
      productId: product8.id,
      attrs: [
        { name: "Размер", value: "17x8.5" },
        { name: "Вылет (ET)", value: "0 мм" },
        { name: "Материал", value: "Сплав A356, T6 термообработка" },
        { name: "Нагрузка", value: "1 134 кг" },
        { name: "Покрытие", value: "Матовый чёрный" },
      ],
    },
    {
      productId: product9.id,
      attrs: [
        { name: "Длина", value: '50 дюймов (127 см)' },
        { name: "Световой поток", value: "43 080 люмен" },
        { name: "Потребляемая мощность", value: "296 Вт" },
        { name: "Класс защиты", value: "IP69K" },
        { name: "Гарантия", value: "Пожизненная" },
      ],
    },
    {
      productId: product10.id,
      attrs: [
        { name: "Ширина ступеньки", value: '5 дюймов (127 мм)' },
        { name: "Материал", value: "Высокопрочная сталь" },
        { name: "Покрытие", value: "Порошковое, Gloss Black" },
        { name: "Максимальная нагрузка", value: "350 кг" },
      ],
    },
    {
      productId: product11.id,
      attrs: [
        { name: "Диаметр корпуса", value: "2.5 дюйма (63.5 мм)" },
        { name: "Регулировка", value: "DSC (Dual Speed Compression)" },
        { name: "Материал корпуса", value: "Анодированный алюминий 6061-T6" },
        { name: "Тип резервуара", value: "Выносной" },
        { name: "Вес (за шт.)", value: "7.8 кг" },
      ],
    },
    {
      productId: product12.id,
      attrs: [
        { name: "Длина", value: '20 дюймов (50.8 см)' },
        { name: "Световой поток", value: "15 264 люмен" },
        { name: "Потребляемая мощность", value: "132 Вт" },
        { name: "Класс защиты", value: "IP68" },
        { name: "Гарантия", value: "Пожизненная" },
      ],
    },
    {
      productId: product13.id,
      attrs: [
        { name: "Материал", value: "Термополиолефин (TPO)" },
        { name: "Количество в комплекте", value: "3 шт. (2 передних + 1 задний)" },
        { name: "Цвет", value: "Чёрный" },
        { name: "Вес комплекта", value: "4.5 кг" },
      ],
    },
    {
      productId: product14.id,
      attrs: [
        { name: "Материал", value: "Сталь с порошковым покрытием" },
        { name: "Динамическая нагрузка", value: "75 кг" },
        { name: "Статическая нагрузка", value: "300 кг" },
        { name: "Установка", value: "Без сверления, штатные точки" },
      ],
    },
    {
      productId: product15.id,
      attrs: [
        { name: "Диаметр корпуса", value: "2.5 дюйма (63.5 мм)" },
        { name: "Тип резервуара", value: "Выносной с регулятором давления" },
        { name: "Количество в комплекте", value: "4 шт." },
        { name: "Максимальный лифт", value: "4 дюйма (102 мм)" },
        { name: "Гарантия", value: "Пожизненная" },
      ],
    },
    {
      productId: product16.id,
      attrs: [
        { name: "Размер кузова", value: '5.7 футов (173 см)' },
        { name: "Материал", value: "Винил морского класса + алюминиевая рама" },
        { name: "Тип складывания", value: "Tri-Fold (три секции)" },
        { name: "Время установки", value: "15 минут" },
      ],
    },
    {
      productId: product17.id,
      attrs: [
        { name: "Тип", value: "Full LED с градиентным эффектом" },
        { name: "Класс защиты", value: "IP67" },
        { name: "Установка", value: "Plug-and-Play" },
        { name: "Гарантия", value: "3 года" },
      ],
    },
    {
      productId: product18.id,
      attrs: [
        { name: "Материал", value: "Кованый алюминий" },
        { name: "Тип шарнира", value: "Uni-Ball сферический подшипник" },
        { name: "Совместимый лифт", value: "2–6 дюймов" },
        { name: "Количество в комплекте", value: "2 шт. (левый + правый)" },
        { name: "Вес комплекта", value: "6.8 кг" },
      ],
    },
  ];

  for (const { productId, attrs } of productAttributes) {
    for (let i = 0; i < attrs.length; i++) {
      await prisma.productAttribute.create({
        data: {
          productId,
          name: attrs[i].name,
          value: attrs[i].value,
          sortOrder: i,
        },
      });
    }
  }

  console.log("Created product attributes.");

  // ─── Blog Posts ───────────────────────────────────────────────────────────────
  await prisma.blogPost.createMany({
    data: [
      {
        title: "Как выбрать подвеску для Ford Raptor",
        slug: "kak-vybrat-podvesku-dlya-ford-raptor",
        excerpt:
          "Подробный гид по выбору подвески для Ford Raptor: стоковая vs aftermarket, лучшие бренды и на что обратить внимание.",
        contentMd: `## Зачем менять подвеску на Ford Raptor?

Ford Raptor — один из самых популярных пикапов для бездорожья, но даже стоковая подвеска не всегда справляется с экстремальными условиями. Если вы планируете серьёзные внедорожные вылазки или хотите улучшить комфорт на дороге, замена подвески — правильное решение.

### На что обратить внимание

При выборе подвески важно учитывать несколько ключевых факторов:

- **Тип эксплуатации** — трасса, лёгкое бездорожье или хардкор-оффроуд
- **Желаемый лифт** — от 2 до 6 дюймов в зависимости от задач
- **Бюджет** — от базовых спейсеров до полноценных комплектов с резервуарными амортизаторами
- **Совместимость** — убедитесь, что комплект подходит для вашего года выпуска

### Лучшие бренды подвески для Raptor

**Fox Racing Shox** — OEM-поставщик для Raptor, предлагает как стоковые замены, так и улучшенные варианты с внешними резервуарами. Модели Fox 2.5 и 3.0 Factory Series — золотой стандарт.

**King Shocks** — премиальные амортизаторы с возможностью тонкой настройки. Идеальны для гонщиков и серьёзных энтузиастов бездорожья.

**Icon Vehicle Dynamics** — отличное соотношение цены и качества. Комплекты Stage 1–4 позволяют выбрать оптимальный уровень апгрейда.

### Наши рекомендации

Для большинства владельцев Raptor мы рекомендуем начать с **комплекта Fox 2.5 Performance Elite** — он обеспечивает заметное улучшение как на дороге, так и на бездорожье, при этом сохраняя заводскую геометрию подвески.

Если вам нужна помощь с подбором подвески для вашего Raptor — напишите нам, мы поможем выбрать оптимальный вариант!`,
        coverImage: "/images/blog/raptor-suspension.jpg",
        author: "AutoParts4x4",
        publishedAt: new Date("2026-02-15"),
        seoTitle: "Как выбрать подвеску для Ford Raptor — гид по выбору",
        seoDescription:
          "Подробный гид по выбору подвески для Ford Raptor: Fox, King, Icon. Сравнение брендов, советы по выбору лифт-кита.",
        isPublished: true,
      },
      {
        title: "Лучший автосвет для Ford Bronco",
        slug: "luchshiy-avtosvet-dlya-ford-bronco",
        excerpt:
          "Обзор лучших вариантов автосвета для Ford Bronco: LED-фары, дополнительные прожекторы и лайтбары.",
        contentMd: `## Почему стоит обновить свет на Ford Bronco

Новый Ford Bronco — отличный внедорожник, но штатный свет не всегда достаточен для ночных поездок по бездорожью. Рассмотрим лучшие варианты апгрейда.

### LED-фары

Замена штатных галогенных фар на LED — самый популярный апгрейд. Преимущества:

- **Яркость** — LED-фары дают в 3–5 раз больше света
- **Долговечность** — срок службы до 50 000 часов
- **Энергоэффективность** — меньшая нагрузка на электросистему
- **Внешний вид** — современный белый свет вместо жёлтого

### Лучшие бренды

1. **Rigid Industries** — премиальные LED-продукты с отличной оптикой
2. **Baja Designs** — лидер в сегменте внедорожного света
3. **KC HiLiTES** — легендарный бренд с долгой историей
4. **Morimoto** — отличные LED-фары с plug-and-play установкой

### Дополнительный свет

Для серьёзного бездорожья рекомендуем установить:

- **Лайтбар на крышу** — от 20 до 50 дюймов, для максимального освещения
- **Прожекторы на бампер** — точечный или заливающий свет
- **Рок-лайты** — подсветка под днищем для ночного оффроуда

### Что мы рекомендуем

Для повседневного использования **Morimoto XB LED** — это plug-and-play решение, которое устанавливается за 30 минут без модификаций. Для бездорожья добавьте **лайтбар Baja Designs OnX6+** — и ночь превратится в день!`,
        coverImage: "/images/blog/bronco-lights.jpg",
        author: "AutoParts4x4",
        publishedAt: new Date("2026-02-28"),
        seoTitle: "Лучший автосвет для Ford Bronco — LED фары и лайтбары",
        seoDescription:
          "Обзор лучшего автосвета для Ford Bronco: LED-фары Morimoto, лайтбары Baja Designs, прожекторы Rigid Industries.",
        isPublished: true,
      },
      {
        title: "Lift kit или leveling kit для Dodge Ram: что выбрать?",
        slug: "lift-kit-ili-leveling-kit-dodge-ram",
        excerpt:
          "Разбираемся в разнице между lift kit и leveling kit для Dodge Ram. Что лучше выбрать и для каких целей.",
        contentMd: `## Lift kit vs Leveling kit — в чём разница?

Если вы хотите поднять свой Dodge Ram, у вас есть два основных варианта: **leveling kit** и **lift kit**. Разберёмся, чем они отличаются и что лучше для ваших задач.

### Leveling kit

Leveling kit — это простой и доступный способ выровнять переднюю часть автомобиля с задней. Стоковый Ram имеет заводской наклон (rake) — передняя часть ниже задней примерно на 1–2 дюйма.

**Преимущества:**
- Доступная цена (от $100–300)
- Простая установка (2–3 часа)
- Возможность установить колёса до 33–35 дюймов
- Не влияет на гарантию
- Сохраняет заводское поведение на дороге

**Недостатки:**
- Подъём только передней части (1.5–2.5 дюйма)
- Не подходит для серьёзного бездорожья
- Может незначительно ухудшить плавность хода

### Lift kit

Lift kit поднимает весь автомобиль равномерно — от 3 до 8+ дюймов. Это серьёзная модификация для тех, кто хочет максимальный клиренс.

**Преимущества:**
- Значительное увеличение клиренса
- Возможность установить колёса 35–40 дюймов
- Улучшенная проходимость на бездорожье
- Агрессивный внешний вид

**Недостатки:**
- Высокая стоимость (от $1000 до $5000+)
- Сложная установка (8–16 часов)
- Может потребовать дополнительных модификаций
- Повышенный расход топлива

### Наши рекомендации

| Задача | Рекомендация |
|--------|-------------|
| Установить колёса 33" | Leveling kit |
| Выровнять внешний вид | Leveling kit |
| Лёгкое бездорожье | Leveling kit или Lift 3" |
| Серьёзный оффроуд | Lift kit 4–6" |
| Максимальный лифт | Lift kit 6–8" |

Для большинства владельцев Dodge Ram мы рекомендуем **leveling kit** — это оптимальный баланс между стоимостью, простотой установки и результатом. Если вы планируете серьёзное бездорожье, выбирайте **lift kit от 4 дюймов** от проверенных брендов: **Rough Country**, **BDS Suspension** или **ReadyLIFT**.`,
        coverImage: "/images/blog/ram-lift.jpg",
        author: "AutoParts4x4",
        publishedAt: new Date("2026-01-20"),
        seoTitle: "Lift kit или leveling kit для Dodge Ram — что выбрать?",
        seoDescription:
          "Сравнение lift kit и leveling kit для Dodge Ram: разница, преимущества, стоимость. Помощь в выборе.",
        isPublished: true,
      },
      {
        title: "LED-оптика для внедорожников: полный гид",
        slug: "led-optika-dlya-vnedorozhnikov-polnyy-gid",
        excerpt:
          "Всё, что нужно знать о LED-оптике для внедорожников: виды, характеристики, лучшие бренды и советы по установке.",
        contentMd: `## Почему LED-оптика — лучший выбор для внедорожника

Светодиодная оптика давно перестала быть роскошью и стала необходимостью для любого внедорожника. Разберём все аспекты выбора LED-света.

### Виды LED-оптики

**Головной свет (фары)**
Замена штатных фар на LED — первый шаг к улучшению видимости. Современные LED-фары обеспечивают чёткую границу светотеневой линии и не слепят встречных водителей.

**Лайтбары (световые балки)**
Устанавливаются на крышу, бампер или капот. Бывают:
- **Точечные (spot)** — дальний свет, узкий луч
- **Заливающие (flood)** — широкий ближний свет
- **Комбинированные (combo)** — сочетание обоих типов

**Дополнительные фары (pods)**
Компактные LED-прожекторы размером 2–6 дюймов для установки на бампер, A-стойки или багажник.

**Рок-лайты**
Подсветка под днищем автомобиля для ночного бездорожья.

### Ключевые характеристики

При выборе LED-оптики обратите внимание на:

1. **Световой поток (люмены)** — чем больше, тем ярче
2. **Цветовая температура** — 5000–6500K для белого света
3. **Степень защиты (IP)** — минимум IP67 для внедорожного использования
4. **Материал корпуса** — алюминий с хорошим теплоотводом
5. **Гарантия** — от 2 лет у надёжных брендов

### Топ брендов LED-оптики

- **Rigid Industries** — абсолютный лидер, используется в профессиональных гонках
- **Baja Designs** — премиальное качество, инновационные технологии
- **KC HiLiTES** — легендарный американский бренд
- **Rough Country** — доступные решения хорошего качества
- **Nilight** — бюджетный вариант для начала

### Советы по установке

- Всегда используйте реле и предохранители для подключения
- Обеспечьте надёжное крепление — вибрации на бездорожье разрушают слабые кронштейны
- Правильно настройте угол наклона, чтобы не слепить встречных
- Проверяйте местное законодательство — в некоторых регионах лайтбары запрещены на дорогах общего пользования`,
        coverImage: "/images/blog/led-guide.jpg",
        author: "AutoParts4x4",
        publishedAt: new Date("2026-03-05"),
        seoTitle: "LED-оптика для внедорожников: полный гид по выбору",
        seoDescription:
          "Полный гид по LED-оптике для внедорожников: фары, лайтбары, прожекторы. Лучшие бренды, характеристики, советы по установке.",
        isPublished: true,
      },
      {
        title: "Аксессуары для Toyota Tacoma: топ-10 must-have",
        slug: "aksessuary-dlya-toyota-tacoma-top-10",
        excerpt:
          "Подборка 10 лучших аксессуаров для Toyota Tacoma, которые улучшат функциональность и внешний вид вашего пикапа.",
        contentMd: `## Лучшие аксессуары для Toyota Tacoma

Toyota Tacoma — один из самых популярных среднеразмерных пикапов, и рынок аксессуаров для него огромен. Мы собрали **топ-10 аксессуаров**, которые стоит установить в первую очередь.

### 1. Тоннеау-крышка (крышка кузова)

Защищает груз в кузове от дождя, снега и любопытных глаз. Бывают мягкие (roll-up), жёсткие складные и жёсткие одинарные. Рекомендуем: **BAKFlip MX4** — складная жёсткая крышка с отличной герметичностью.

### 2. Защита днища

Skid plate для защиты картера двигателя, раздаточной коробки и топливного бака. Особенно важно для тех, кто выезжает на бездорожье.

### 3. Лифт подвески

Даже 2-дюймовый leveling kit преображает внешний вид Tacoma и позволяет установить колёса большего диаметра.

### 4. Силовой бампер

Передний силовой бампер с площадкой под лебёдку — must-have для серьёзного бездорожья. Популярные бренды: **C4 Fabrication**, **ARB**, **CBI Offroad**.

### 5. LED-оптика

Замена штатных фар на LED и установка дополнительного света значительно улучшают видимость в тёмное время суток.

### 6. Рейлинг в кузове

Система рейлингов и крепежей для организации груза в кузове. **Decked** — одна из лучших систем хранения для пикапов.

### 7. Шноркель

Для тех, кто форсирует водные преграды. Шноркель также защищает двигатель от пыли в пустынных условиях.

### 8. All-weather коврики

**WeatherTech** или **Husky Liners** — резиновые коврики, которые защищают салон от грязи, воды и снега.

### 9. Лебёдка

Электрическая лебёдка на 9000–12000 фунтов — страховка на бездорожье. **Warn** — золотой стандарт в индустрии.

### 10. Экспедиционный багажник

Багажник на крышу для перевозки дополнительного снаряжения. Идеален для путешествий и кемпинга.

---

Все эти аксессуары вы можете заказать у нас. Пишите в WhatsApp для консультации!`,
        coverImage: "/images/blog/tacoma-accessories.jpg",
        author: "AutoParts4x4",
        publishedAt: new Date("2026-03-10"),
        seoTitle: "Топ-10 аксессуаров для Toyota Tacoma — must-have",
        seoDescription:
          "Лучшие аксессуары для Toyota Tacoma: тоннеау-крышка, защита днища, силовой бампер, LED-оптика и другие must-have.",
        isPublished: true,
      },
    ],
  });

  console.log("Created blog posts.");
  console.log("Seeding complete!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
