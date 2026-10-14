/**
 * Database seed script that imports normalized products.
 * Clears all existing dummy data and replaces with real products.
 */

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  VEHICLE_BRANDS,
  VEHICLE_MODELS,
  CATEGORIES,
  PRODUCT_BRANDS,
  type CategoryConfig,
} from "./lib/import-config";
import type { NormalizedProduct } from "./import-products";

function createPrisma() {
  const connectionString =
    process.env.DATABASE_URL ??
    "postgresql://dauletkydrali@localhost:5432/autoparts4x4";
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

// ─── Seed reference data ────────────────────────────────────────────────────

async function seedBrands(prisma: PrismaClient) {
  console.log("  Creating vehicle brands...");
  for (const brand of Object.values(VEHICLE_BRANDS)) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name, description: brand.description, isPublished: true },
      create: { id: brand.id, name: brand.name, slug: brand.slug, description: brand.description, isPublished: true },
    });
  }
}

async function seedModels(prisma: PrismaClient) {
  console.log("  Creating vehicle models and generations...");
  for (const model of VEHICLE_MODELS) {
    const brand = VEHICLE_BRANDS[model.brandSlug];
    if (!brand) {
      console.warn(`  ⚠ Brand ${model.brandSlug} not found for model ${model.slug}`);
      continue;
    }

    await prisma.model.upsert({
      where: { slug: model.slug },
      update: {
        name: model.name,
        displayName: model.displayName,
        shortDescription: model.shortDescription,
        yearFrom: model.yearFrom,
        isPublished: true,
      },
      create: {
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
      const existing = await prisma.generation.findUnique({
        where: { modelId_slug: { modelId: model.id, slug: gen.slug } },
      });
      if (existing) {
        await prisma.generation.update({
          where: { id: existing.id },
          data: { name: gen.name, yearFrom: gen.yearFrom, yearTo: gen.yearTo, isPublished: true },
        });
      } else {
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
  }
}

async function seedCategories(prisma: PrismaClient) {
  console.log("  Creating categories and subcategories...");
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, icon: cat.icon, isPublished: true },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        isPublished: true,
      },
    });

    for (const sub of cat.subcategories) {
      const existing = await prisma.subcategory.findUnique({
        where: { categoryId_slug: { categoryId: cat.id, slug: sub.slug } },
      });
      if (existing) {
        await prisma.subcategory.update({
          where: { id: existing.id },
          data: { name: sub.name, description: sub.description, isPublished: true },
        });
      } else {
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
  }
}

async function seedProductBrands(prisma: PrismaClient) {
  console.log("  Creating product brands...");
  for (const pb of PRODUCT_BRANDS) {
    await prisma.productBrand.upsert({
      where: { slug: pb.slug },
      update: { name: pb.name, description: pb.description, isPublished: true },
      create: { id: pb.id, name: pb.name, slug: pb.slug, description: pb.description, isPublished: true },
    });
  }
}

// ─── Clear existing products ────────────────────────────────────────────────

async function clearProducts(prisma: PrismaClient) {
  console.log("  Deleting existing products (cascading)...");
  const count = await prisma.product.count();
  await prisma.productAttribute.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productCompatibility.deleteMany();
  await prisma.product.deleteMany();
  console.log(`  Deleted ${count} existing products`);
}

// ─── DB Lookup Maps (built from actual DB records) ──────────────────────────

interface DbLookups {
  categoryBySlug: Map<string, string>;
  subcategoryByKey: Map<string, string>; // "catSlug/subSlug" -> id
  productBrandBySlug: Map<string, string>;
  vehicleBrandBySlug: Map<string, string>;
  vehicleModelBySlug: Map<string, string>;
  generationsByModel: Map<string, { id: string; name: string; slug: string; yearFrom: number | null; yearTo: number | null }[]>;
}

async function buildDbLookups(prisma: PrismaClient): Promise<DbLookups> {
  const categories = await prisma.category.findMany({ include: { subcategories: true } });
  const productBrands = await prisma.productBrand.findMany();
  const vehicleBrands = await prisma.brand.findMany();
  const vehicleModels = await prisma.model.findMany({ include: { generations: true } });

  const categoryBySlug = new Map<string, string>();
  const subcategoryByKey = new Map<string, string>();
  for (const cat of categories) {
    categoryBySlug.set(cat.slug, cat.id);
    for (const sub of cat.subcategories) {
      subcategoryByKey.set(`${cat.slug}/${sub.slug}`, sub.id);
    }
  }

  const productBrandBySlug = new Map<string, string>();
  for (const pb of productBrands) {
    productBrandBySlug.set(pb.slug, pb.id);
  }

  const vehicleBrandBySlug = new Map<string, string>();
  for (const vb of vehicleBrands) {
    vehicleBrandBySlug.set(vb.slug, vb.id);
  }

  const vehicleModelBySlug = new Map<string, string>();
  const generationsByModel = new Map<string, { id: string; name: string; slug: string; yearFrom: number | null; yearTo: number | null }[]>();
  for (const m of vehicleModels) {
    vehicleModelBySlug.set(m.slug, m.id);
    generationsByModel.set(m.slug, m.generations.map((g) => ({
      id: g.id, name: g.name, slug: g.slug, yearFrom: g.yearFrom, yearTo: g.yearTo,
    })));
  }

  console.log(`  DB lookups: ${categoryBySlug.size} categories, ${subcategoryByKey.size} subcats, ${productBrandBySlug.size} product brands, ${vehicleModelBySlug.size} models`);

  return { categoryBySlug, subcategoryByKey, productBrandBySlug, vehicleBrandBySlug, vehicleModelBySlug, generationsByModel };
}

function findGenerationId(
  lookups: DbLookups,
  modelSlug: string,
  hint: string,
  yearFrom: number | null
): string | null {
  const gens = lookups.generationsByModel.get(modelSlug);
  if (!gens || !gens.length) return null;

  // Try to match by hint text
  if (hint) {
    const hintLower = hint.toLowerCase();
    for (const gen of gens) {
      if (gen.name.toLowerCase().includes(hintLower) || gen.slug.includes(hintLower)) {
        return gen.id;
      }
      const numMatch = hintLower.match(/(\d+)/);
      if (numMatch) {
        const num = numMatch[1];
        if (gen.name.includes(num) || gen.slug.includes(num)) {
          return gen.id;
        }
      }
    }
  }

  // Match by year range
  if (yearFrom) {
    for (const gen of gens) {
      if (gen.yearFrom && gen.yearFrom <= yearFrom && (!gen.yearTo || gen.yearTo >= yearFrom)) {
        return gen.id;
      }
    }
  }

  // Fallback: return the newest generation
  return gens[gens.length - 1].id;
}

// ─── Import products ────────────────────────────────────────────────────────

async function importProducts(prisma: PrismaClient, products: NormalizedProduct[], lookups: DbLookups) {
  console.log(`  Importing ${products.length} products...`);

  let created = 0;
  let skipped = 0;

  for (const product of products) {
    const categoryId = lookups.categoryBySlug.get(product.categorySlug);
    if (!categoryId) {
      console.warn(`  ⚠ Category ${product.categorySlug} not found, skipping: ${product.name}`);
      skipped++;
      continue;
    }

    const subcategoryId = lookups.subcategoryByKey.get(`${product.categorySlug}/${product.subcategorySlug}`) || null;
    const productBrandId = lookups.productBrandBySlug.get(product.productBrandSlug) || null;

    // Generate SEO fields
    // Leave SEO fields empty unless the sheet provides them: the product page
    // builds unique title/description from brand + name + vehicle + price
    // (lib/product-text.ts). Generated "… | AutoParts4x4" titles were identical
    // for same-named products and doubled the brand.
    const seoTitle = product.seoTitle || null;
    const seoDescription = product.seoDescription || null;
    const shortDescription = product.shortDescription ||
      product.scrapedDescription?.slice(0, 200) || null;
    const description = product.description ||
      product.scrapedDescription || null;

    try {
      // Handle duplicate SKUs by appending slug suffix
      let sku = product.sku;
      if (sku) {
        const existing = await prisma.product.findUnique({ where: { sku } });
        if (existing) {
          sku = `${sku}-${product.slug.slice(-8)}`;
        }
      }

      const createdProduct = await prisma.product.create({
        data: {
          name: product.name,
          slug: product.slug,
          sku,
          productBrandId,
          categoryId,
          subcategoryId,
          shortDescription,
          description,
          priceType: product.priceType,
          price: product.price,
          currency: "USD",
          status: "preorder",
          isFeatured: false,
          isNew: false,
          isPublished: true,
          originCountry: "США",
          seoTitle,
          seoDescription,
          shippingNotes: "Под заказ из США: 2–4 недели до Алматы, далее транспортной компанией по Казахстану. Точный срок и стоимость доставки подтвердит менеджер.",
          warrantyNotes: "Гарантия производителя.",
        },
      });

      // Images
      const images = product.scrapedImages || [];
      for (let i = 0; i < images.length; i++) {
        await prisma.productImage.create({
          data: {
            productId: createdProduct.id,
            url: images[i],
            alt: `${product.name} - фото ${i + 1}`,
            sortOrder: i,
            isPrimary: i === 0,
          },
        });
      }

      // Attributes
      for (let i = 0; i < product.attributes.length; i++) {
        const attr = product.attributes[i];
        await prisma.productAttribute.create({
          data: {
            productId: createdProduct.id,
            name: attr.name,
            value: attr.value,
            sortOrder: i,
          },
        });
      }

      // Scraped specs as additional attributes
      if (product.scrapedSpecs) {
        const existingNames = new Set(product.attributes.map((a) => a.name));
        let sortIdx = product.attributes.length;
        for (const [name, value] of Object.entries(product.scrapedSpecs)) {
          if (!existingNames.has(name) && value) {
            await prisma.productAttribute.create({
              data: {
                productId: createdProduct.id,
                name,
                value,
                sortOrder: sortIdx++,
              },
            });
          }
        }
      }

      // Compatibilities
      for (const compat of product.compatibilities) {
        const brandId = lookups.vehicleBrandBySlug.get(compat.vehicleBrandSlug);
        const modelId = lookups.vehicleModelBySlug.get(compat.vehicleModelSlug);
        if (!brandId || !modelId) continue;

        const generationId = findGenerationId(
          lookups,
          compat.vehicleModelSlug,
          compat.generationHint,
          compat.yearFrom
        );

        await prisma.productCompatibility.create({
          data: {
            productId: createdProduct.id,
            brandId,
            modelId,
            generationId,
            yearFrom: compat.yearFrom,
            yearTo: compat.yearTo,
          },
        });
      }

      created++;
      if (created % 25 === 0) {
        console.log(`  ... created ${created}/${products.length} products`);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.warn(`  ⚠ Failed to create "${product.name}": ${msg}`);
      skipped++;
    }
  }

  console.log(`\n  ✅ Created: ${created}, Skipped: ${skipped}`);
}

// ─── Main export ────────────────────────────────────────────────────────────

export async function seedFromProducts(products: NormalizedProduct[]) {
  const prisma = createPrisma();

  try {
    console.log("\n─── Seeding reference data ───\n");
    await seedBrands(prisma);
    await seedModels(prisma);
    await seedCategories(prisma);
    await seedProductBrands(prisma);

    console.log("\n─── Clearing existing products ───\n");
    await clearProducts(prisma);

    console.log("\n─── Building DB lookups ───\n");
    const lookups = await buildDbLookups(prisma);

    console.log("\n─── Importing products ───\n");
    await importProducts(prisma, products, lookups);

    console.log("\n─── Import complete ───\n");
  } finally {
    await prisma.$disconnect();
  }
}

// Allow running standalone
if (process.argv[1]?.includes("seed-from-sheet")) {
  import("fs").then(({ existsSync, readFileSync }) => {
    const file = process.argv[2] || "data/normalized-products.json";
    if (!existsSync(file)) {
      console.error(`File not found: ${file}. Run import-products.ts first.`);
      process.exit(1);
    }
    const products = JSON.parse(readFileSync(file, "utf-8"));
    seedFromProducts(products).catch(console.error);
  });
}
