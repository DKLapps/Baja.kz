import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  VEHICLE_BRANDS,
  VEHICLE_MODELS,
  CATEGORIES,
  PRODUCT_BRANDS,
} from "../scripts/lib/import-config";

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

  // ─── Vehicle Brands ─────────────────────────────────────────────────────────
  console.log("Creating vehicle brands...");
  for (const brand of Object.values(VEHICLE_BRANDS)) {
    await prisma.brand.create({
      data: {
        id: brand.id,
        name: brand.name,
        slug: brand.slug,
        description: brand.description,
        isPublished: true,
      },
    });
  }

  // ─── Vehicle Models & Generations ───────────────────────────────────────────
  console.log("Creating vehicle models and generations...");
  for (const model of VEHICLE_MODELS) {
    const brand = VEHICLE_BRANDS[model.brandSlug];
    if (!brand) continue;

    await prisma.model.create({
      data: {
        id: model.id,
        brandId: brand.id,
        name: model.name,
        slug: model.slug,
        displayName: model.displayName,
        shortDescription: model.shortDescription,
        yearFrom: model.yearFrom,
        isPublished: true,
      },
    });

    for (const gen of model.generations) {
      await prisma.generation.create({
        data: {
          id: gen.id,
          modelId: model.id,
          name: gen.name,
          slug: gen.slug,
          yearFrom: gen.yearFrom,
          yearTo: gen.yearTo,
          isPublished: true,
        },
      });
    }
  }

  // ─── Categories & Subcategories ─────────────────────────────────────────────
  console.log("Creating categories and subcategories...");
  for (const cat of CATEGORIES) {
    await prisma.category.create({
      data: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        isPublished: true,
      },
    });

    for (const sub of cat.subcategories) {
      await prisma.subcategory.create({
        data: {
          id: sub.id,
          categoryId: cat.id,
          name: sub.name,
          slug: sub.slug,
          description: sub.description,
          isPublished: true,
        },
      });
    }
  }

  // ─── Product Brands ─────────────────────────────────────────────────────────
  console.log("Creating product brands...");
  for (const pb of PRODUCT_BRANDS) {
    await prisma.productBrand.create({
      data: {
        id: pb.id,
        name: pb.name,
        slug: pb.slug,
        description: pb.description,
        isPublished: true,
      },
    });
  }

  // ─── Blog Posts ─────────────────────────────────────────────────────────────
  console.log("Creating blog posts...");
  await prisma.blogPost.create({
    data: {
      title: "Как выбрать амортизаторы для бездорожья",
      slug: "kak-vybrat-amortizatory-dlya-bezdorozhya",
      excerpt: "Подробное руководство по выбору амортизаторов FOX, King Shocks и Bilstein для вашего внедорожника.",
      contentMd: `# Как выбрать амортизаторы для бездорожья

Выбор амортизаторов — одно из самых важных решений при подготовке внедорожника. В этой статье мы разберём основные типы амортизаторов и поможем определиться с выбором.

## Типы амортизаторов

### Monotube (однотрубные)
Простая и надёжная конструкция. Подходит для повседневной езды с эпизодическим бездорожьем.

### Reservoir (с выносным резервуаром)
Дополнительный объём масла улучшает охлаждение. Идеальны для активного бездорожья.

### Internal Bypass (с внутренним байпасом)
Максимальная производительность. Для серьёзных внедорожных экспедиций и соревнований.

## Популярные бренды

- **FOX** — лидер рынка внедорожных амортизаторов
- **King Shocks** — ручная сборка, гоночное качество
- **Bilstein** — немецкое качество по доступной цене
- **ICON** — отличное соотношение цена/качество

Свяжитесь с нами для подбора амортизаторов под ваш автомобиль!`,
      author: "AutoParts4x4",
      publishedAt: new Date(),
      isPublished: true,
    },
  });

  await prisma.blogPost.create({
    data: {
      title: "Обзор LED освещения для внедорожников 2025",
      slug: "obzor-led-osveshcheniya-dlya-vnedorozhnikov-2025",
      excerpt: "Сравниваем лучшие LED лайтбары и поды от Baja Designs, KC HiLiTES и Rigid Industries.",
      contentMd: `# Обзор LED освещения для внедорожников 2025

LED освещение — must-have для любого внедорожника. Разбираем лучшие варианты на рынке.

## Baja Designs
Профессиональный внедорожный свет. Серия Squadron Pro — самые популярные LED поды.

## KC HiLiTES
Легендарный бренд с 1970 года. Серия FLEX ERA — универсальное решение.

## Rigid Industries
Инновационные LED решения. E-Series PRO — классика лайтбаров.

## Diode Dynamics
Лучшее соотношение цена/качество. Stage Series — хит продаж.

Все бренды доступны к заказу с доставкой по Казахстану!`,
      author: "AutoParts4x4",
      publishedAt: new Date(),
      isPublished: true,
    },
  });

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
