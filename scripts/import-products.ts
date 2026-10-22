#!/usr/bin/env npx tsx
/**
 * Legacy: the original Google Sheets import. The sheet is no longer
 * maintained — products are edited in the admin, which is the source of truth.
 * --step=import deletes and recreates every product, wiping admin edits,
 * photos and descriptions, so it refuses to run without --force (only for
 * rebuilding a throwaway local database).
 * Usage:
 *   npx tsx scripts/import-products.ts --step=fetch
 *   npx tsx scripts/import-products.ts --step=normalize
 *   npx tsx scripts/import-products.ts --step=scrape
 *   npx tsx scripts/import-products.ts --step=import
 *   npx tsx scripts/import-products.ts --all
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { fetchSheetCSV, parseCSV, type SheetRow, type SuspensionRow, type LightingRow, type StorageRow, type RecoveryRow } from "./lib/google-sheets";
import {
  mapProductBrandSlug,
  mapVehicleBrandSlug,
  mapVehicleModelSlug,
  mapSuspensionSubcategory,
  mapLightingSubcategory,
  mapStorageSubcategory,
  mapRecoverySubcategory,
  parsePrice,
  parseYears,
  slugify,
} from "./lib/import-config";
import { VEHICLE_ATTRIBUTE } from "../lib/product-text";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface NormalizedProduct {
  name: string;
  slug: string;
  sku: string | null;
  categorySlug: string;
  subcategorySlug: string;
  productBrandSlug: string;
  price: number | null;
  priceType: "fixed" | "on_request";
  sourceUrl: string | null;
  attributes: { name: string; value: string }[];
  compatibilities: {
    vehicleBrandSlug: string;
    vehicleModelSlug: string;
    generationHint: string;
    yearFrom: number | null;
    yearTo: number | null;
  }[];
  // Populated by scraper
  scrapedImages?: string[];
  scrapedDescription?: string;
  scrapedSpecs?: Record<string, string>;
  // Populated by SEO generator
  seoTitle?: string;
  seoDescription?: string;
  shortDescription?: string;
  description?: string;
}

const DATA_DIR = "data";
const RAW_CSV_FILE = `${DATA_DIR}/raw-sheet.csv`;
const PARSED_ROWS_FILE = `${DATA_DIR}/parsed-rows.json`;
const NORMALIZED_FILE = `${DATA_DIR}/normalized-products.json`;
const SCRAPED_FILE = `${DATA_DIR}/scraped-products.json`;

// ─── Step 1: Fetch CSV ──────────────────────────────────────────────────────

async function stepFetch() {
  console.log("\n═══ Step 1: Fetching CSV from Google Sheets ═══\n");
  mkdirSync(DATA_DIR, { recursive: true });

  const csv = await fetchSheetCSV(0);
  writeFileSync(RAW_CSV_FILE, csv, "utf-8");
  console.log(`Saved raw CSV to ${RAW_CSV_FILE}`);

  const rows = parseCSV(csv);
  writeFileSync(PARSED_ROWS_FILE, JSON.stringify(rows, null, 2), "utf-8");

  const counts = {
    suspension: rows.filter((r) => r.section === "suspension").length,
    lighting: rows.filter((r) => r.section === "lighting").length,
    storage: rows.filter((r) => r.section === "storage").length,
    recovery: rows.filter((r) => r.section === "recovery").length,
  };
  console.log(`\nParsed ${rows.length} total rows:`, counts);
  console.log(`Saved parsed rows to ${PARSED_ROWS_FILE}`);
}

// ─── Step 2: Normalize ──────────────────────────────────────────────────────

function normalizeSuspension(row: SuspensionRow): NormalizedProduct {
  const brandSlug = mapProductBrandSlug(row.brand);
  const subcatSlug = mapSuspensionSubcategory(row.name, row.position);
  const vBrandSlug = mapVehicleBrandSlug(row.vehicleBrand);
  const vModelSlug = mapVehicleModelSlug(vBrandSlug, row.vehicleModel);
  const years = parseYears(row.years);

  const slug = slugify(`${row.brand}-${row.name}-${row.vehicleBrand}-${row.vehicleModel}`);

  const attributes: { name: string; value: string }[] = [];
  // The sheet's vehicle text goes into the product heading (lib/product-text.ts):
  // compatibilities only cover vehicles that have a model page.
  const vehicle = [row.vehicleBrand, row.vehicleModel, row.years].join(" ").replace(/\s+/g, " ").trim();
  if (row.vehicleBrand && row.vehicleModel) attributes.push({ name: VEHICLE_ATTRIBUTE, value: vehicle });
  if (row.position) attributes.push({ name: "Позиция", value: row.position });
  if (row.lift) attributes.push({ name: "Лифт", value: row.lift });

  const compatibilities = vModelSlug
    ? [{
        vehicleBrandSlug: vBrandSlug,
        vehicleModelSlug: vModelSlug,
        generationHint: row.generation,
        yearFrom: years.yearFrom,
        yearTo: years.yearTo,
      }]
    : [];

  return {
    name: row.name,
    slug,
    sku: null,
    categorySlug: "suspension",
    subcategorySlug: subcatSlug,
    productBrandSlug: brandSlug,
    price: null,
    priceType: "on_request",
    sourceUrl: row.url || null,
    attributes,
    compatibilities,
  };
}

function normalizeLighting(row: LightingRow): NormalizedProduct {
  const brandSlug = mapProductBrandSlug(row.brand);
  const subcatSlug = mapLightingSubcategory(row.type, row.family);
  const { price, priceType } = parsePrice(row.priceUsd);

  const slug = slugify(`${row.brand}-${row.sku || row.name}`);

  const attributes: { name: string; value: string }[] = [];
  if (row.beamColor) attributes.push({ name: "Цвет / Тип луча", value: row.beamColor });
  if (row.lumens && row.lumens !== "уточнить") attributes.push({ name: "Люмены", value: row.lumens });
  if (row.watts && row.watts !== "уточнить") attributes.push({ name: "Ватты", value: row.watts });
  if (row.packaging) attributes.push({ name: "Упаковка", value: row.packaging });
  if (row.family) attributes.push({ name: "Семейство", value: row.family });

  return {
    name: row.name,
    slug,
    sku: row.sku || null,
    categorySlug: "lighting",
    subcategorySlug: subcatSlug,
    productBrandSlug: brandSlug,
    price,
    priceType,
    sourceUrl: row.url || null,
    attributes,
    compatibilities: [],
  };
}

function normalizeStorage(row: StorageRow): NormalizedProduct {
  const brandSlug = mapProductBrandSlug(row.brand);
  const subcatSlug = mapStorageSubcategory(row.type, row.series);
  const { price, priceType } = parsePrice(row.priceUsd);

  const slug = slugify(`${row.brand}-${row.sku || row.name}`);

  const attributes: { name: string; value: string }[] = [];
  if (row.volumeGallon && row.volumeGallon !== "—") attributes.push({ name: "Объём (галлон)", value: row.volumeGallon });
  if (row.volumeLiter && row.volumeLiter !== "—") attributes.push({ name: "Объём (литр)", value: row.volumeLiter });
  if (row.colorMaterial) attributes.push({ name: "Цвет / Материал", value: row.colorMaterial });
  if (row.series) attributes.push({ name: "Серия", value: row.series });

  return {
    name: row.name,
    slug,
    sku: row.sku || null,
    categorySlug: "expedition",
    subcategorySlug: subcatSlug,
    productBrandSlug: brandSlug,
    price,
    priceType,
    sourceUrl: row.url || null,
    attributes,
    compatibilities: [],
  };
}

function normalizeRecovery(row: RecoveryRow): NormalizedProduct {
  const brandSlug = mapProductBrandSlug(row.brand);
  const subcatSlug = mapRecoverySubcategory(row.type, row.series);
  const { price, priceType } = parsePrice(row.priceUsd);

  const slug = slugify(`${row.brand}-${row.sku || row.name}`);

  const attributes: { name: string; value: string }[] = [];
  if (row.loadRating && row.loadRating !== "уточнить") attributes.push({ name: "Нагрузка (WLL/MBS)", value: row.loadRating });
  if (row.ropeCompatibility) attributes.push({ name: "Совместимость (трос)", value: row.ropeCompatibility });
  if (row.color) attributes.push({ name: "Цвет", value: row.color });
  if (row.series) attributes.push({ name: "Серия", value: row.series });

  return {
    name: row.name,
    slug,
    sku: row.sku || null,
    categorySlug: "recovery",
    subcategorySlug: subcatSlug,
    productBrandSlug: brandSlug,
    price,
    priceType,
    sourceUrl: row.url || null,
    attributes,
    compatibilities: [],
  };
}

function stepNormalize() {
  console.log("\n═══ Step 2: Normalizing parsed rows ═══\n");

  if (!existsSync(PARSED_ROWS_FILE)) {
    throw new Error(`${PARSED_ROWS_FILE} not found. Run --step=fetch first.`);
  }

  const rows: SheetRow[] = JSON.parse(readFileSync(PARSED_ROWS_FILE, "utf-8"));
  const products: NormalizedProduct[] = [];
  const slugSet = new Set<string>();

  for (const row of rows) {
    let product: NormalizedProduct;
    switch (row.section) {
      case "suspension":
        product = normalizeSuspension(row);
        break;
      case "lighting":
        product = normalizeLighting(row);
        break;
      case "storage":
        product = normalizeStorage(row);
        break;
      case "recovery":
        product = normalizeRecovery(row);
        break;
    }

    // Ensure unique slugs
    let slug = product.slug;
    let counter = 2;
    while (slugSet.has(slug)) {
      slug = `${product.slug}-${counter}`;
      counter++;
    }
    product.slug = slug;
    slugSet.add(slug);

    products.push(product);
  }

  writeFileSync(NORMALIZED_FILE, JSON.stringify(products, null, 2), "utf-8");

  // Stats
  const cats: Record<string, number> = {};
  const brands: Record<string, number> = {};
  for (const p of products) {
    cats[p.categorySlug] = (cats[p.categorySlug] || 0) + 1;
    brands[p.productBrandSlug] = (brands[p.productBrandSlug] || 0) + 1;
  }

  console.log(`Normalized ${products.length} products`);
  console.log("By category:", cats);
  console.log("By brand:", brands);
  console.log(`Saved to ${NORMALIZED_FILE}`);
}

// ─── Step 3: Scrape ─────────────────────────────────────────────────────────

async function stepScrape() {
  console.log("\n═══ Step 3: Scraping product pages ═══\n");

  if (!existsSync(NORMALIZED_FILE)) {
    throw new Error(`${NORMALIZED_FILE} not found. Run --step=normalize first.`);
  }

  // Dynamic import to handle the scraper
  const { scrapeProducts } = await import("./scrape-products");
  const products: NormalizedProduct[] = JSON.parse(readFileSync(NORMALIZED_FILE, "utf-8"));
  const scraped = await scrapeProducts(products);

  writeFileSync(SCRAPED_FILE, JSON.stringify(scraped, null, 2), "utf-8");
  console.log(`\nSaved scraped data to ${SCRAPED_FILE}`);
}

// ─── Step 4: Import to DB ───────────────────────────────────────────────────

async function stepImport() {
  if (!process.argv.includes("--force")) {
    throw new Error(
      "The Google Sheet is retired; products live in the admin. --step=import deletes every product " +
        "(admin edits, photos, descriptions). Pass --force only to rebuild a throwaway local database."
    );
  }
  console.log("\n═══ Step 4: Importing to database ═══\n");

  const sourceFile = existsSync(SCRAPED_FILE) ? SCRAPED_FILE : NORMALIZED_FILE;
  if (!existsSync(sourceFile)) {
    throw new Error(`No data file found. Run --step=fetch and --step=normalize first.`);
  }

  const { seedFromProducts } = await import("./seed-from-sheet");
  const products: NormalizedProduct[] = JSON.parse(readFileSync(sourceFile, "utf-8"));
  await seedFromProducts(products);
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const step = args.find((a) => a.startsWith("--step="))?.split("=")[1];
  const all = args.includes("--all");

  if (!step && !all) {
    console.log(`
Usage:
  npx tsx scripts/import-products.ts --step=fetch       # Download CSV
  npx tsx scripts/import-products.ts --step=normalize   # Normalize data
  npx tsx scripts/import-products.ts --step=scrape      # Scrape product pages
  npx tsx scripts/import-products.ts --step=import      # Import to database
  npx tsx scripts/import-products.ts --all              # All steps
    `);
    process.exit(0);
  }

  try {
    if (all || step === "fetch") await stepFetch();
    if (all || step === "normalize") stepNormalize();
    if (all || step === "scrape") await stepScrape();
    if (all || step === "import") await stepImport();

    console.log("\n✅ Done!\n");
  } catch (error) {
    console.error("\n❌ Error:", error);
    process.exit(1);
  }
}

main();
