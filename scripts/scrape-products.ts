/**
 * Web scraper for product pages.
 * Extracts images, descriptions, and specs from manufacturer websites.
 */

import { existsSync, readFileSync, writeFileSync } from "fs";
import * as cheerio from "cheerio";
import pLimit from "p-limit";
import type { NormalizedProduct } from "./import-products";
import { extractProductImages, isJunkImageUrl } from "./lib/product-images";

const CACHE_FILE = "data/scrape-cache.json";
const CONCURRENCY = 2; // Be polite to servers
const DELAY_MS = 1000; // 1 second between requests

type ScrapeCache = Record<string, {
  images: string[];
  description: string;
  specs: Record<string, string>;
  timestamp: number;
}>;

function loadCache(): ScrapeCache {
  if (existsSync(CACHE_FILE)) {
    return JSON.parse(readFileSync(CACHE_FILE, "utf-8"));
  }
  return {};
}

function saveCache(cache: ScrapeCache) {
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf-8");
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, retries = 2): Promise<string | null> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
      });

      if (response.status === 403 || response.status === 404) {
        // Don't retry 403/404 — these won't change
        return null;
      }

      if (!response.ok) {
        console.warn(`  HTTP ${response.status} for ${url}`);
        if (attempt < retries - 1) await delay(1500 * (attempt + 1));
        continue;
      }

      return await response.text();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (attempt === retries - 1) {
        console.warn(`  Fetch failed: ${msg.slice(0, 60)} — ${url.slice(0, 60)}`);
      }
      if (attempt < retries - 1) await delay(1500);
    }
  }
  return null;
}

// ─── Extractors ─────────────────────────────────────────────────────────────

interface ScrapedData {
  images: string[];
  description: string;
  specs: Record<string, string>;
}

function extractJsonLd($: cheerio.CheerioAPI): Record<string, unknown> | null {
  const scripts = $('script[type="application/ld+json"]');
  for (let i = 0; i < scripts.length; i++) {
    try {
      const data = JSON.parse($(scripts[i]).html() || "");
      // Could be an array
      const item = Array.isArray(data) ? data[0] : data;
      if (item["@type"] === "Product" || item["@type"]?.includes?.("Product")) {
        return item;
      }
    } catch { /* skip */ }
  }
  return null;
}

function cleanDescriptionText(raw: string): string {
  if (!raw) return "";
  const text = raw
    // Complete CSS rules
    .replace(/[.#*\[][^{}]{0,300}\{[^}]*\}/g, "")
    // Unterminated CSS rules at tail (for pre-truncated strings)
    .replace(/[.#*\[][^{}]{0,300}\{[^}]*$/g, "")
    // <style>/<script>
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text || text.length < 15) return "";
  if (/^[.#*\[]|[{}]/.test(text)) return "";
  return text;
}

function extractDescription($: cheerio.CheerioAPI): string {
  // 1. Meta description
  const metaDesc = $('meta[name="description"]').attr("content") || "";

  // 2. JSON-LD description
  const jsonLd = extractJsonLd($);
  const ldDesc = (jsonLd?.description as string) || "";

  // 3. Product description from page
  const descSelectors = [
    ".product-description",
    ".product__description",
    '[class*="description"]',
    "#product-description",
    ".pdp-description",
    '[itemprop="description"]',
  ];

  let pageDesc = "";
  for (const sel of descSelectors) {
    const $el = $(sel).first();
    if ($el.length === 0) continue;
    // Remove style/script/PB-style nodes before reading text, don't mutate DOM
    const $clone = $el.clone();
    $clone.find("style, script, [data-pb-style], noscript").remove();
    const text = cleanDescriptionText($clone.text());
    if (text && text.length > 30) {
      pageDesc = text.slice(0, 500);
      break;
    }
  }

  // Return the longest (all already cleaned)
  const cleanedLd = cleanDescriptionText(ldDesc);
  const cleanedMeta = cleanDescriptionText(metaDesc);
  return (
    [cleanedLd, pageDesc, cleanedMeta].sort((a, b) => b.length - a.length)[0] ||
    ""
  );
}

function extractSpecs($: cheerio.CheerioAPI): Record<string, string> {
  const specs: Record<string, string> = {};

  // 1. JSON-LD additionalProperty
  const jsonLd = extractJsonLd($);
  if (jsonLd?.additionalProperty && Array.isArray(jsonLd.additionalProperty)) {
    for (const prop of jsonLd.additionalProperty) {
      if (prop.name && prop.value) {
        specs[prop.name] = String(prop.value);
      }
    }
  }

  // 2. Spec table patterns
  const tableSelectors = [
    ".product-specs table",
    ".specifications table",
    '[class*="spec"] table',
    ".product-details table",
    "table.specs",
  ];

  for (const sel of tableSelectors) {
    $(sel)
      .find("tr")
      .each((_, tr) => {
        const cells = $(tr).find("td, th");
        if (cells.length >= 2) {
          const key = $(cells[0]).text().trim();
          const val = $(cells[1]).text().trim();
          if (key && val) specs[key] = val;
        }
      });
    if (Object.keys(specs).length > 0) break;
  }

  // 3. DL/DT/DD patterns
  $("dl")
    .find("dt")
    .each((_, dt) => {
      const key = $(dt).text().trim();
      const val = $(dt).next("dd").text().trim();
      if (key && val) specs[key] = val;
    });

  return specs;
}

// ─── Main scraper ───────────────────────────────────────────────────────────

async function scrapeSingleProduct(
  url: string,
  product: { name: string },
  cache: ScrapeCache
): Promise<ScrapedData | null> {
  // Check cache
  const cached = cache[url];
  if (cached && Date.now() - cached.timestamp < 7 * 24 * 60 * 60 * 1000) {
    return { images: cached.images, description: cached.description, specs: cached.specs };
  }

  const html = await fetchWithRetry(url);
  if (!html) return null;

  const $ = cheerio.load(html);
  // Only the product's own gallery (Shopify JSON / Magento gallery / JSON-LD /
  // og:image) — never every <img> on the page, which pulled in banners,
  // badges and sibling products. Run scripts/fix-product-images.ts after
  // import to download-check and dedupe them.
  const { images: found } = await extractProductImages(url, product);
  const images = found.filter((src) => !isJunkImageUrl(src)).slice(0, 8);
  const description = extractDescription($);
  const specs = extractSpecs($);

  // Update cache
  cache[url] = { images, description, specs, timestamp: Date.now() };

  return { images, description, specs };
}

export async function scrapeProducts(products: NormalizedProduct[]): Promise<NormalizedProduct[]> {
  const cache = loadCache();
  const limit = pLimit(CONCURRENCY);
  const urlProducts = products.filter((p) => p.sourceUrl);
  const noUrlProducts = products.filter((p) => !p.sourceUrl);

  console.log(`Scraping ${urlProducts.length} products with URLs (${noUrlProducts.length} without URLs)`);

  // Group by domain to avoid hitting same server too fast
  let scraped = 0;
  let failed = 0;

  const tasks = urlProducts.map((product) =>
    limit(async () => {
      const url = product.sourceUrl!;
      try {
        const data = await scrapeSingleProduct(url, product, cache);
        if (data) {
          product.scrapedImages = data.images;
          product.scrapedDescription = data.description;
          product.scrapedSpecs = data.specs;
          scraped++;
          if (scraped % 10 === 0) {
            console.log(`  Scraped ${scraped}/${urlProducts.length} (${failed} failed)`);
            saveCache(cache);
          }
        } else {
          failed++;
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.warn(`  Failed to scrape ${url}: ${msg}`);
        failed++;
      }
      await delay(DELAY_MS);
    })
  );

  await Promise.all(tasks);
  saveCache(cache);

  console.log(`\nScraping complete: ${scraped} successful, ${failed} failed`);

  return [...urlProducts, ...noUrlProducts];
}
