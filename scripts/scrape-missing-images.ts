/**
 * Scrape missing product images from alternative sources.
 * Tries manufacturer sites with different patterns, then falls back to retailers.
 */

import { readFileSync, writeFileSync } from "fs";
import * as cheerio from "cheerio";
import pLimit from "p-limit";
import type { NormalizedProduct } from "./import-products";

const CONCURRENCY = 2;
const DELAY_MS = 800;

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function extractImages($: cheerio.CheerioAPI, baseUrl: string): string[] {
  const images = new Set<string>();

  // JSON-LD
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html() || "");
      const item = Array.isArray(data) ? data[0] : data;
      if (item?.image) {
        const imgs = Array.isArray(item.image) ? item.image : [item.image];
        for (const img of imgs) {
          const url = typeof img === "string" ? img : img?.url;
          if (url) images.add(url);
        }
      }
    } catch { /* skip */ }
  });

  // OG image
  const og = $('meta[property="og:image"]').attr("content");
  if (og) images.add(og);

  // Product gallery
  $('img[data-src], .product-gallery img, .product-images img, [class*="product-image"] img, [class*="gallery"] img').each((_, el) => {
    const src = $(el).attr("data-src") || $(el).attr("data-zoom-image") || $(el).attr("src");
    if (src && !src.includes("placeholder") && !src.includes("svg") && !src.includes("icon") && !src.includes("logo")) {
      images.add(src);
    }
  });

  // Resolve relative URLs
  const resolved: string[] = [];
  for (const img of images) {
    try {
      resolved.push(new URL(img, baseUrl).href);
    } catch {
      resolved.push(img);
    }
  }

  return resolved.filter(u => u.startsWith("http")).slice(0, 5);
}

// ─── Alternative URL generators per brand ───────────────────────────────────

function getAlternativeUrls(product: NormalizedProduct): string[] {
  const urls: string[] = [];
  const name = product.name.toLowerCase();
  const sku = product.sku;
  const brand = product.productBrandSlug;

  // 4WheelParts search
  const searchTerm = encodeURIComponent(`${product.name} ${sku || ""}`);
  urls.push(`https://www.4wheelparts.com/search?q=${searchTerm}`);

  // Brand-specific alternative patterns
  switch (brand) {
    case "kc-hilites":
      // Try kchilites.com with different URL patterns
      if (sku) {
        urls.push(`https://www.kchilites.com/${sku.toLowerCase()}.html`);
        urls.push(`https://www.kchilites.com/products/${sku.toLowerCase()}`);
      }
      break;

    case "diode-dynamics":
      // DiodeDynamics Shopify store
      if (sku) {
        urls.push(`https://www.diodedynamics.com/catalogsearch/result/?q=${sku}`);
      }
      const ddSlug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-");
      urls.push(`https://www.diodedynamics.com/${ddSlug}.html`);
      break;

    case "fox":
      // FOX Shopify
      const foxSlug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-");
      urls.push(`https://ridefox.com/products/${foxSlug}`);
      break;

    case "bilstein":
      // Bilstein offroad site
      urls.push(`https://offroad.bilstein.com/en/products/`);
      if (name.includes("6112")) urls.push("https://offroad.bilstein.com/en/products/bilstein-b8-6112/");
      if (name.includes("5100")) urls.push("https://offroad.bilstein.com/en/products/bilstein-b8-5100/");
      if (name.includes("8100")) urls.push("https://offroad.bilstein.com/en/products/bilstein-b8-8100/");
      if (name.includes("8112")) urls.push("https://offroad.bilstein.com/en/products/bilstein-b8-8112/");
      if (name.includes("4600")) urls.push("https://offroad.bilstein.com/en/products/bilstein-b6-4600/");
      break;

    case "rotopax":
      // RotopaX Shopify
      if (sku) {
        const rpSlug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        urls.push(`https://www.rotopax.com/products/${rpSlug}`);
      }
      break;

    case "factor-55":
      // Factor 55 Shopify
      const f55Slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-");
      urls.push(`https://www.factor55.com/products/${f55Slug}`);
      break;
  }

  // Stage 3 Motorsports (generic retailer)
  urls.push(`https://www.stage3motorsports.com/search.php?search_query=${searchTerm}`);

  return urls;
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function tryGetImages(product: NormalizedProduct): Promise<string[]> {
  const altUrls = getAlternativeUrls(product);

  for (const url of altUrls) {
    await delay(DELAY_MS);
    const html = await fetchPage(url);
    if (!html) continue;

    const $ = cheerio.load(html);
    const images = extractImages($, url);

    if (images.length > 0) {
      return images;
    }
  }

  return [];
}

async function main() {
  const products: NormalizedProduct[] = JSON.parse(readFileSync("data/scraped-products.json", "utf-8"));
  const missing = products.filter((p) => !p.scrapedImages || p.scrapedImages.length === 0);

  console.log(`\nSearching images for ${missing.length} products without images...\n`);

  const limit = pLimit(CONCURRENCY);
  let found = 0;
  let processed = 0;

  const tasks = missing.map((product) =>
    limit(async () => {
      const images = await tryGetImages(product);
      if (images.length > 0) {
        product.scrapedImages = images;
        found++;
      }
      processed++;
      if (processed % 10 === 0) {
        console.log(`  Processed ${processed}/${missing.length}, found images for ${found}`);
      }
    })
  );

  await Promise.all(tasks);

  console.log(`\nDone: found images for ${found}/${missing.length} products`);

  // Save updated data
  writeFileSync("data/scraped-products.json", JSON.stringify(products, null, 2), "utf-8");
  console.log("Saved updated data to data/scraped-products.json");
}

main().catch(console.error);
