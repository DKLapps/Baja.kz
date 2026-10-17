/**
 * Strict product-image extraction + image quality checks.
 *
 * The original scraper grabbed every <img data-src>, every srcset entry and
 * og:image of a page. On real manufacturer sites that collected site-wide
 * banners (King Shocks: the same 7 images on 74 products), security badges
 * (SiteLock on all Diode Dynamics products), logos (MAXTRAX), social-share
 * banners (ICON) and — on series/listing pages — photos of sibling products
 * (Rigid E-Series 4"…50" all attached to the 10" bar).
 *
 * Here every platform gets a source that only contains the product's own
 * gallery, and every candidate is downloaded and checked before use.
 */

import * as cheerio from "cheerio";
import { existsSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export const MIN_IMAGE_SIDE = 500; // px — smaller images look blurry in the 600px gallery
/** Below MIN_IMAGE_SIDE but still usable when it is the product's only real photo. */
export const MIN_FALLBACK_SIDE = 200;
export const MAX_IMAGES_PER_PRODUCT = 8;

// ─── Fetching ───────────────────────────────────────────────────────────────

export type FetchResult = { status: number; body: string | null; finalUrl: string };

export async function fetchText(url: string, accept = "text/html"): Promise<FetchResult> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: accept, "Accept-Language": "en-US,en;q=0.9" },
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) return { status: res.status, body: await res.text(), finalUrl: res.url };
      // 403/404 will not change on retry
      if (res.status === 403 || res.status === 404 || attempt === 1) {
        return { status: res.status, body: null, finalUrl: res.url };
      }
    } catch {
      if (attempt === 1) return { status: 0, body: null, finalUrl: url };
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return { status: 0, body: null, finalUrl: url };
}

/**
 * Optional fallback for sites that block plain HTTP clients (Baja Designs,
 * KC HiLiTES, Bilstein answer 403). Uses the Firecrawl API when
 * FIRECRAWL_API_KEY is set; returns null otherwise.
 */
export async function fetchViaFirecrawl(url: string): Promise<string | null> {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ url, formats: ["rawHtml"], onlyMainContent: false }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { rawHtml?: string } };
    return json.data?.rawHtml ?? null;
  } catch {
    return null;
  }
}

// ─── URL helpers ────────────────────────────────────────────────────────────

export function toHttps(url: string): string {
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("http://")) return `https://${url.slice(7)}`;
  return url;
}

/**
 * Identity key for "same file, different rendition": strips CDN size
 * suffixes, resize params and cache-busting so that e.g.
 * foo_100x100.jpg?v=1, foo_1200x.jpg and http://…/foo.jpg collapse into one.
 */
export function imageKey(raw: string): string {
  let u: URL;
  try {
    u = new URL(toHttps(raw));
  } catch {
    return raw.toLowerCase();
  }
  let path = decodeURIComponent(u.pathname).toLowerCase();
  // Magento: /media/catalog/product/cache/<hash>/a/b/file.jpg
  path = path.replace(/\/cache\/[0-9a-f]{20,}\//, "/");
  // Shopify: file_100x100.jpg, file_1200x.jpg, file_x600.jpg, file_100x100@2x.jpg, _crop_center
  path = path.replace(/_(\d+x\d*|x\d+)(_crop_[a-z]+)?(@\dx)?(?=\.[a-z0-9]+$)/, "");
  // WordPress / generic: file-300x300.jpg, file-scaled.jpg
  path = path.replace(/-(\d{2,4}x\d{2,4}|scaled)(?=\.[a-z0-9]+$)/, "");
  return `${u.hostname.replace(/^www\./, "")}${path}`;
}

const JUNK_URL =
  /(logo|sitelock|shield\/|socialshare|social[-_]share|favicon|sprite|placeholder|no[-_]?image|badge|payment|paypal|klarna|affirm|trust|icons?\/|\/icon[-_.]|banner|swatch|flag[-_]|review[-_]?stars|loading\.gif)/i;

/** URL patterns that are never product photos (logos, badges, banners…). */
export function isJunkImageUrl(url: string): boolean {
  if (JUNK_URL.test(url)) return true;
  if (/\.(svg|gif)(\?|$)/i.test(url)) return true;
  // Shopify thumbnail crops (…&height=100&width=100)
  if (/[?&](height|width)=(\d{1,3})(&|$)/.test(url) && !/[?&](height|width)=\d{4}/.test(url)) {
    const m = url.match(/[?&](?:height|width)=(\d+)/);
    if (m && Number(m[1]) < MIN_IMAGE_SIDE) return true;
  }
  return false;
}

/** Ask Shopify CDN for a large rendition instead of a thumbnail. */
export function upgradeShopifySize(url: string): string {
  if (!/cdn\.shopify\.com|\/cdn\/shop\//.test(url)) return url;
  const u = new URL(toHttps(url));
  u.searchParams.delete("crop");
  u.searchParams.delete("height");
  u.searchParams.set("width", "1600");
  u.pathname = u.pathname.replace(/_(\d+x\d*|x\d+)(_crop_[a-z]+)?(@\dx)?(?=\.[a-z0-9]+$)/i, "");
  return u.toString();
}

/**
 * BigCommerce CDN (Baja Designs) serves resized copies like
 * …__123.1280.1280__456.386.513.jpg; ask for the 1280 px rendition instead.
 */
export function upgradeBigCommerceSize(url: string): string {
  if (!/cdn\d*\.bigcommerce\.com/.test(url)) return url;
  return url.replace(/(__\d+\.\d+)\.\d+\.\d+(\.(?:jpe?g|png|webp))/i, "$1.1280.1280$2");
}

// ─── Name matching (listing / search pages) ─────────────────────────────────

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/["″”]/g, " in ")
    .replace(/(\d)([a-z]{1,3})\b/g, "$1 $2") // 30ft → 30 ft, 17mm → 17 mm
    .replace(/[^a-z0-9а-яё.]+/gi, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length > 1 || /\d/.test(t))
    // shocks → shock, boards → board (but not "glass", "dds")
    .map((t) => (t.length > 3 && /[^s]s$/.test(t) && !/\d/.test(t) ? t.slice(0, -1) : t));
}

/** Filler words that say nothing about which product it is. */
const STOP = new Set([
  "in", "inch", "the", "and", "for", "with", "led", "light", "series", "kit", "of", "one",
  "system", "suspension", "lift", "x", "ft", "mm", "w", "авто", "для", "html", "www", "com", "product",
]);
/** Variant words: nice to match, but the base product page is still right. */
const OPTIONAL = new Set([
  "spot", "flood", "combo", "driving", "diffused", "wide", "beam", "pair", "single", "each",
  "white", "black", "pod", "bar", "surface", "mount", "flush", "universal", "set",
  "recovery", "board", "track", "energy", "color", "bow", "shackle", "utv", "atv", "sae", "dot",
]);
/** Words that mark a different product line when only the candidate has them. */
const DISTINCT = new Set([
  "infrared", "ir", "adapt", "radiance", "midnight", "rgbw", "rgb", "amber", "elite", "pro",
  "xl", "mini", "max", "sport", "exp", "cdcv", "cdxs", "billet", "tubular", "bypass",
  "clear", "yellow",
]);

/**
 * How well a candidate (title + URL) names the same product, 0..1+.
 * ≥ 1 means every significant word matched. Numbers are hard constraints
 * (10" ≠ 20", 2.5 ≠ 2.0); a candidate-only DISTINCT word means another line.
 */
export function nameMatchScore(productName: string, candidateTitle: string, candidateUrl = ""): number {
  // Sheet names carry annotations: "(пара)", "(set of 4)", "— для UTV/ATV".
  // Words in parentheses or after a dash only add a bonus; numbers outside
  // parentheses stay hard constraints (ICON "— 4Runner 0–2"" must match 0-2").
  const core = productName.replace(/\([^)]*\)/g, " ");
  const [head] = core.split(/\s[—–]\s/);
  const p = tokens(core);
  const headWords = new Set(tokens(head));
  const pSet = new Set(tokens(productName));
  const titleTokens = tokens(candidateTitle);
  const title = new Set(titleTokens);
  const all = new Set([...title, ...tokens(candidateUrl.replace(/[-_/]+/g, " "))]);

  for (const n of p.filter((t) => /^\d+(\.\d+)?$/.test(t))) if (!all.has(n)) return 0;
  for (const w of title) if (DISTINCT.has(w) && !pSet.has(w)) return 0;

  // Russian words never appear on US sites — they must not block a match.
  const words = [...new Set(tokens(productName))].filter(
    (t) => !/^\d+(\.\d+)?$/.test(t) && !STOP.has(t) && !/[а-яё]/i.test(t)
  );
  const required = words.filter((w) => headWords.has(w) && !OPTIONAL.has(w));
  const optionalHits = words.filter((w) => !required.includes(w) && all.has(w)).length;
  const coverage = required.length ? required.filter((w) => all.has(w)).length / required.length : 1;
  // Tie-break toward the candidate with fewer unrelated words, and toward the
  // "standard" variant when a family has standard/flush/etc. versions
  const extra = titleTokens.filter((t) => !pSet.has(t) && !STOP.has(t) && t !== "standard").length;
  const standardBonus = title.has("standard") ? 0.0006 : 0;
  return coverage + optionalHits * 0.01 - extra * 0.001 + standardBonus;
}

/**
 * Pick the best candidate, or null when the match is weak or ambiguous:
 * a full match (≥ 1) wins outright; a 75 % match only when it clearly beats
 * the runner-up (several near-identical siblings → better no photo than a
 * wrong one).
 */
export function pickBestMatch<T>(candidates: { item: T; score: number }[]): T | null {
  const sorted = [...candidates].sort((a, b) => b.score - a.score);
  const [best, second] = sorted;
  if (!best) return null;
  if (best.score >= 0.98 && (!second || best.score - second.score >= 0.0005)) return best.item;
  if (best.score >= 0.75 && (!second || best.score - second.score >= 0.25)) return best.item;
  return null;
}

// ─── Extractors ─────────────────────────────────────────────────────────────

type JsonLdNode = Record<string, unknown>;

function imageList(img: unknown): string[] {
  const list = Array.isArray(img) ? img : img ? [img] : [];
  return list
    .map((i) => (typeof i === "string" ? i : ((i as { url?: string; contentUrl?: string })?.url ?? (i as { contentUrl?: string })?.contentUrl)))
    .filter((x): x is string => !!x);
}

const isProductType = (type: unknown) =>
  (typeof type === "string" && type.includes("Product")) ||
  (Array.isArray(type) && type.some((t) => typeof t === "string" && t.includes("Product")));

/**
 * A ProductGroup (Baja Designs) lists every variant — clear and amber lenses,
 * pair and single. Pick the variant this product is: by SKU digits (sheet
 * "567803" ↔ site "49-7803-2") and by name, where a candidate-only word like
 * "Amber" disqualifies it.
 */
function pickVariant(variants: JsonLdNode[], product: { name: string; sku?: string | null }): JsonLdNode | null {
  const skuTail = product.sku?.replace(/\D/g, "").slice(-4);
  const scored = variants.map((v) => {
    const vSku = String(v.sku ?? v.mpn ?? "");
    const skuHit = !!skuTail && skuTail.length === 4 && vSku.replace(/\D/g, "").includes(skuTail);
    const nameScore = nameMatchScore(product.name, String(v.name ?? ""));
    return { item: v, score: nameScore === 0 ? 0 : nameScore + (skuHit ? 1 : 0) };
  });
  const top = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  if (!top.length) return null;
  // Same product code with/without harness ("49-7803-2" / "49-7803-2NH") — same photos
  const code = (v: JsonLdNode) => String(v.sku ?? "").replace(/-\d*[A-Z]*$/i, "");
  const tied = top.filter((x) => top[0].score - x.score < 0.0005);
  if (tied.length > 1 && tied.every((x) => code(x.item) === code(tied[0].item))) return tied[0].item;
  return pickBestMatch(top);
}

function jsonLdProductImages($: cheerio.CheerioAPI, product?: { name: string; sku?: string | null }): string[] {
  const out: string[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).text());
      const nodes: JsonLdNode[] = Array.isArray(data) ? data : data["@graph"] ?? [data];
      for (const node of nodes) {
        if (!isProductType(node?.["@type"])) continue;
        const groupImages = imageList(node.image);
        const variants = Array.isArray(node.hasVariant) ? (node.hasVariant as JsonLdNode[]) : [];
        const variant = product && variants.length ? pickVariant(variants, product) : null;
        if (variant) {
          // Gallery files carry the variant code: FGXX_49-7803-2-IMG_002…
          const code = String(variant.sku ?? "").replace(/-\d*[A-Z]*$/i, "");
          // A variant's own image list repeats the whole group gallery after
          // its swatch photo — keep the swatch plus files of this variant only
          const [own, ...rest] = imageList(variant.image);
          const pool = [...rest, ...groupImages];
          const related = code.length >= 4 ? pool.filter((u) => u.includes(code)) : [];
          out.push(...(own ? [own] : []), ...(related.length ? related : groupImages));
        } else {
          out.push(...groupImages);
        }
      }
    } catch {
      /* invalid JSON-LD */
    }
  });
  return [...new Set(out)];
}

/** Magento product gallery (core "mage/gallery/gallery" or Amasty "amzoomer"). */
function magentoGallery($: cheerio.CheerioAPI): string[] {
  const out: { src: string; pos: number; main: boolean }[] = [];
  $('script[type="text/x-magento-init"]').each((_, el) => {
    if (out.length) return; // first gallery on the page is the product's
    const text = $(el).text();
    if (!text.includes("mage/gallery/gallery") && !text.includes("amzoomer")) return;
    try {
      const walk = (o: unknown): void => {
        if (!o || typeof o !== "object") return;
        const rec = o as Record<string, unknown>;
        const gallery = (rec["mage/gallery/gallery"] ?? rec["Amasty_Conf/js/amzoomer"]) as
          | { data?: Record<string, unknown>[] }
          | undefined;
        if (gallery?.data) {
          for (const item of gallery.data) {
            if (item.type && item.type !== "image") continue;
            const src = (item.full || item.img) as string | undefined;
            if (src) out.push({ src, pos: Number(item.position) || 0, main: !!item.isMain });
          }
          return;
        }
        Object.values(rec).forEach(walk);
      };
      walk(JSON.parse(text));
    } catch {
      /* ignore */
    }
  });
  return out
    .sort((a, b) => Number(b.main) - Number(a.main) || a.pos - b.pos)
    .map((x) => x.src);
}

function isShopify(html: string): boolean {
  return /cdn\.shopify\.com|Shopify\.theme|\/cdn\/shop\//.test(html);
}

async function shopifyProductImages(origin: string, handle: string): Promise<string[]> {
  const res = await fetchText(`${origin}/products/${handle}.js`, "application/json");
  if (!res.body) return [];
  try {
    const json = JSON.parse(res.body) as { images?: string[] };
    return (json.images ?? []).map((src) => upgradeShopifySize(toHttps(src)));
  } catch {
    return [];
  }
}

/** Shopify's built-in predictive search — finds a product when the sheet URL is dead. */
async function shopifySearch(origin: string, name: string): Promise<string | null> {
  // Drop Russian annotations and parentheses — Shopify search ANDs all words
  const clean = name
    .replace(/\([^)]*\)/g, " ")
    .split(/\s[—–]\s/)
    .filter((part) => !/[а-яё]/i.test(part))
    .join(" ")
    .replace(/[а-яё]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const q = encodeURIComponent(clean.slice(0, 80));
  const res = await fetchText(
    `${origin}/search/suggest.json?q=${q}&resources[type]=product&resources[limit]=10`,
    "application/json"
  );
  if (!res.body) return null;
  try {
    const json = JSON.parse(res.body) as {
      resources?: { results?: { products?: { title: string; handle: string }[] } };
    };
    const products = json.resources?.results?.products ?? [];
    // Search results are often siblings — only a clear winner is accepted
    return pickBestMatch(products.map((p) => ({ item: p.handle, score: nameMatchScore(name, p.title, p.handle) })));
  } catch {
    return null;
  }
}

/** On Magento category/series pages, find the link to this product's own page. */
function findListingProductUrl(
  $: cheerio.CheerioAPI,
  name: string,
  baseUrl: string,
  allowGenericLinks = false
): string | null {
  const byHref = new Map<string, number>();
  const consider = (href: string | undefined, text: string) => {
    if (!href) return;
    const abs = new URL(href, baseUrl).href.split("#")[0].replace(/([^:]\/)\/+/g, "$1");
    const clean = text.replace(/\$\s?[\d,.]+/g, " ").replace(/\s+/g, " ").trim();
    const score = nameMatchScore(name, clean, href);
    byHref.set(abs, Math.max(byHref.get(abs) ?? 0, score));
  };
  // Magento listings
  $("a.product-item-link, .product-item a[href], .product-item-name a").each((_, el) => {
    consider($(el).attr("href"), $(el).text());
  });
  // Other platforms (WordPress/BigCommerce at Baja Designs): any link to a
  // product URL on the same site that carries its name as text
  if (byHref.size === 0 && allowGenericLinks) {
    const host = new URL(baseUrl).host;
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href")!;
      let u: URL;
      try {
        u = new URL(href, baseUrl);
      } catch {
        return;
      }
      if (u.host !== host || !/\/products?\/[^/?#]+\/?(\d+\/?)?$/.test(u.pathname)) return;
      const text = $(el).text();
      if (text.trim().length >= 5) consider(href, text);
    });
  }
  return pickBestMatch([...byHref].map(([item, score]) => ({ item, score })));
}

/**
 * Family pages like /led-pods/ss3.html link to variants under the same path
 * (/ss3/standard-bezel.html, /ss3/flush.html). The sheet names the family, so
 * take the standard variant (or the only one).
 */
function findChildProductUrl($: cheerio.CheerioAPI, pageUrl: string): string | null {
  const base = pageUrl.replace(/\.html(\?.*)?$/, "/");
  if (base === pageUrl) return null;
  const children = new Map<string, string>();
  $("a[href]").each((_, el) => {
    const abs = new URL($(el).attr("href")!, pageUrl).href.split("?")[0];
    if (abs.startsWith(base) && abs.endsWith(".html")) {
      children.set(abs, `${children.get(abs) ?? ""} ${$(el).text()}`.toLowerCase());
    }
  });
  if (children.size === 1) return [...children.keys()][0];
  const standard = [...children].find(([href, text]) => /standard/.test(href) || /standard/.test(text));
  return standard?.[0] ?? null;
}

/** Magento catalog search (by SKU first, then name) → the product page URL. */
async function magentoSearch(
  origin: string,
  product: { name: string; sku?: string | null },
  fetchPage: PageFetcher
): Promise<string | null> {
  // Sheet SKUs are sometimes placeholders ("уточнить") — only search real ones
  const sku = product.sku && /^[A-Za-z0-9][A-Za-z0-9._-]{2,}$/.test(product.sku) ? product.sku : null;
  const queries = [sku, product.name.replace(/[—–(].*$/, "").trim()].filter(Boolean) as string[];
  for (const q of queries) {
    const res = await fetchPage(`${origin}/catalogsearch/result/?q=${encodeURIComponent(q)}`);
    if (!res.body) continue;
    const $ = cheerio.load(res.body);
    const found = findListingProductUrl($, product.name, res.finalUrl);
    if (found) return found;
    // SKU searches usually return the exact product as the only hit
    const links = $("a.product-item-link");
    if (q === sku && links.length === 1) {
      const href = links.first().attr("href");
      if (href) return new URL(href, res.finalUrl).href;
    }
  }
  return null;
}

function isMagento(html: string): boolean {
  return /x-magento-init|Magento_|mage\/cookies/.test(html);
}

/** Loads a page's HTML. Swappable so blocked sites can be read from a cache. */
export type PageFetcher = (url: string) => Promise<FetchResult>;

/** Plain fetch, then the Firecrawl API for sites that answer 403. */
export const defaultPageFetcher: PageFetcher = async (url) => {
  const page = await fetchText(url);
  if (page.body || (page.status !== 403 && page.status !== 0)) return page;
  const html = await fetchViaFirecrawl(url);
  return html ? { status: 200, body: html, finalUrl: url } : page;
};

export type Extraction = {
  images: string[];
  /** Which source produced the images — for the report. */
  method: string;
  /** Page the images came from (product page after resolving listings). */
  pageUrl: string | null;
  status: number;
};

/**
 * Resolve a product's own gallery from its source URL. Returns an empty list
 * rather than guessing when the page is not specific to this product.
 */
export async function extractProductImages(
  sourceUrl: string,
  product: { name: string; sku?: string | null },
  depth = 0,
  fetchPage: PageFetcher = defaultPageFetcher
): Promise<Extraction> {
  const url = toHttps(sourceUrl);
  const u = new URL(url);
  const origin = u.origin;

  // Shopify: /products/<handle> → <handle>.js has exactly the product gallery
  const shopifyHandle = u.pathname.match(/\/products\/([^/?#]+)/)?.[1];
  const page = await fetchPage(url);
  const html = page.body;

  if ((shopifyHandle && (!html || isShopify(html))) || (html && isShopify(html)) || page.status === 404) {
    if (shopifyHandle) {
      const imgs = await shopifyProductImages(origin, shopifyHandle);
      if (imgs.length) return { images: imgs, method: "shopify-json", pageUrl: url, status: page.status };
    }
    // Dead link or listing URL (/products/) on a Shopify store → search by name
    if (!html || isShopify(html) || page.status === 404) {
      const handle = await shopifySearch(origin, product.name);
      if (handle) {
        const imgs = await shopifyProductImages(origin, handle);
        if (imgs.length) {
          return { images: imgs, method: "shopify-search", pageUrl: `${origin}/products/${handle}`, status: page.status };
        }
      }
    }
  }

  if (!html) return { images: [], method: "unreachable", pageUrl: url, status: page.status };
  const $ = cheerio.load(html);

  // Magento product page gallery
  const gallery = magentoGallery($);
  if (gallery.length) return { images: gallery, method: "magento-gallery", pageUrl: url, status: page.status };

  // A page with Product structured data is a product page: its "related
  // products" links must not be mistaken for a listing
  const ld = jsonLdProductImages($, product);
  if (ld.length) {
    return {
      images: ld.map((src) => upgradeBigCommerceSize(new URL(src, url).href)),
      method: "json-ld",
      pageUrl: url,
      status: page.status,
    };
  }

  // Listing/series page → follow the matching product link once
  if (depth === 0) {
    const productUrl = findListingProductUrl($, product.name, url, true);
    if (productUrl && productUrl !== url) {
      const inner = await extractProductImages(productUrl, product, depth + 1, fetchPage);
      if (inner.images.length) return { ...inner, method: `listing→${inner.method}` };
    }
    // Family page with variant sub-pages → the standard variant
    const child = isMagento(html) ? findChildProductUrl($, url) : null;
    if (child) {
      const inner = await extractProductImages(child, product, depth + 1, fetchPage);
      if (inner.images.length) return { ...inner, method: `family→${inner.method}` };
    }
    // Magento category page that is not a product page → catalog search
    if (isMagento(html)) {
      const found = await magentoSearch(origin, product, fetchPage);
      if (found && found !== url) {
        const inner = await extractProductImages(found, product, depth + 1, fetchPage);
        if (inner.images.length) return { ...inner, method: `search→${inner.method}` };
      }
    }
    if ($("a.product-item-link").length > 1 || isMagento(html)) {
      // A listing without a confident match: any image here is a sibling's
      return { images: [], method: "listing-no-match", pageUrl: url, status: page.status };
    }
  }

  // Generic product page: structured data first, then og:image
  // og:image is often the site logo (Baja Designs) — only a fallback
  const og = ld.length ? undefined : $('meta[property="og:image"]').attr("content");
  const generic = [...ld, ...(og ? [og] : [])].map((src) => upgradeBigCommerceSize(new URL(src, url).href));
  return {
    images: generic,
    method: ld.length ? "json-ld" : og ? "og-image" : "none",
    pageUrl: url,
    status: page.status,
  };
}

// ─── Image probing ──────────────────────────────────────────────────────────

export type ImageProbe = {
  url: string;
  ok: boolean;
  status: number;
  contentType: string | null;
  bytes: number;
  width: number;
  height: number;
  /** 64-bit difference hash (hex) — near-identical images have close hashes */
  dhash: string | null;
  /** What is behind the product: see imageBackground() */
  background?: ImageBackground;
  error?: string;
};

/**
 * Galleries show products on white only. "white" = studio shot on white;
 * "studio" = plain light-grey studio backdrop (fine once whitened, see
 * scripts/whiten-product-photos.ts); "scene" = lifestyle/installed shot,
 * beam-pattern photo, infographic or cropped close-up.
 * Judged from the four corner patches plus a thin border band, so kits and
 * light bars that touch the edges still count as white.
 */
export type ImageBackground = "white" | "studio" | "scene";

export async function imageBackground(buf: Buffer): Promise<ImageBackground> {
  const { data, info } = await sharp(buf, { failOn: "none" })
    .flatten({ background: "#ffffff" })
    .resize(200, 200, { fit: "inside" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const isWhite = (i: number) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    return Math.min(r, g, b) >= 238 && Math.max(r, g, b) - Math.min(r, g, b) <= 15;
  };
  // thin border band
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.04));
  let border = 0, borderWhite = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y >= band && y < h - band && x >= band && x < w - band) continue;
      border++;
      if (isWhite((y * w + x) * 3)) borderWhite++;
    }
  }
  // corner patches
  const k = Math.max(3, Math.round(Math.min(w, h) * 0.1));
  const corners = [[0, 0], [w - k, 0], [0, h - k], [w - k, h - k]].map(([x0, y0]) => {
    let n = 0, white = 0, light = 0, sum = 0;
    for (let y = y0; y < y0 + k; y++) {
      for (let x = x0; x < x0 + k; x++) {
        const i = (y * w + x) * 3, r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        n++;
        sum += lum;
        if (isWhite(i)) white++;
        if (lum >= 195 && Math.max(r, g, b) - Math.min(r, g, b) <= 22) light++;
      }
    }
    return { white: white / n, light: light / n, mean: sum / n };
  });
  const whiteShare = borderWhite / border;
  const whiteCorners = corners.filter((c) => c.white >= 0.9).length;
  if (whiteCorners >= 3 || whiteShare >= 0.9 || (whiteCorners >= 2 && whiteShare >= 0.7)) return "white";
  const means = corners.map((c) => c.mean);
  if (corners.filter((c) => c.light >= 0.9).length >= 3 && Math.max(...means) - Math.min(...means) < 40) return "studio";
  return "scene";
}

/** Site-relative paths ("/images/products/…") are files we host in public/. */
async function loadImage(url: string): Promise<{ status: number; contentType: string | null; buf?: Buffer }> {
  if (url.startsWith("/") && !url.startsWith("//")) {
    const file = path.join(process.cwd(), "public", decodeURIComponent(url.split("?")[0]));
    if (!existsSync(file)) return { status: 404, contentType: null };
    return { status: 200, contentType: `image/${path.extname(file).slice(1)}`, buf: await readFile(file) };
  }
  // Rate limits and flaky CDNs would otherwise mark a working photo "broken"
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(toHttps(url), {
        headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
      });
      const contentType = res.headers.get("content-type");
      if ((res.status === 429 || res.status >= 500) && attempt < 2) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) return { status: res.status, contentType };
      return { status: res.status, contentType, buf: Buffer.from(await res.arrayBuffer()) };
    } catch (e) {
      if (attempt >= 2) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

export async function probeImage(url: string): Promise<ImageProbe> {
  const base = { url, ok: false, status: 0, contentType: null, bytes: 0, width: 0, height: 0, dhash: null };
  try {
    const res = await loadImage(url);
    const contentType = res.contentType;
    if (!res.buf) return { ...base, status: res.status, contentType, error: `HTTP ${res.status}` };
    const buf = res.buf;
    if (!contentType?.startsWith("image/") && buf.length < 100) {
      return { ...base, status: res.status, contentType, bytes: buf.length, error: "not an image" };
    }
    const img = sharp(buf, { failOn: "none" });
    const meta = await img.metadata();
    const { data } = await sharp(buf, { failOn: "none" })
      .flatten({ background: "#ffffff" })
      .grayscale()
      .resize(9, 8, { fit: "fill" })
      .raw()
      .toBuffer({ resolveWithObject: true });
    let bits = "";
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) bits += data[y * 9 + x] > data[y * 9 + x + 1] ? "1" : "0";
    }
    const dhash = BigInt(`0b${bits}`).toString(16).padStart(16, "0");
    return {
      url,
      ok: true,
      status: res.status,
      contentType,
      bytes: buf.length,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      dhash,
      background: await imageBackground(buf),
    };
  } catch (e) {
    return { ...base, error: e instanceof Error ? e.message.slice(0, 80) : String(e) };
  }
}

export function hammingDistance(a: string, b: string): number {
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let d = 0;
  while (x) {
    d += Number(x & BigInt(1));
    x >>= BigInt(1);
  }
  return d;
}

/** Near-duplicate threshold for 64-bit dHash. */
export const DHASH_DUPLICATE = 6;

export type ImageVerdict = "ok" | "lowres" | "broken" | "junk" | "small" | "banner" | "background";

/** "lowres" = usable only when the product has nothing better. */
export function judgeImage(p: ImageProbe): ImageVerdict {
  if (!p.ok) return "broken";
  if (isJunkImageUrl(p.url) || p.contentType?.includes("svg")) return "junk";
  const ratio = p.width / Math.max(1, p.height);
  if (ratio > 3 || ratio < 1 / 3) return "banner";
  // product galleries are white-background only; w-<hash>.webp files were
  // made (or vetted) by scripts/whiten-product-photos.ts
  if (p.background && p.background !== "white" && !/\/w-[0-9a-f]{12}\.webp$/.test(p.url)) return "background";
  const side = Math.min(p.width, p.height);
  if (side < MIN_FALLBACK_SIDE) return "small";
  if (side < MIN_IMAGE_SIDE) return "lowres";
  return "ok";
}

/**
 * Drop renditions of the same file and visually identical images, keeping the
 * first occurrence (manufacturer order) but upgrading it to the largest copy.
 */
export function dedupeProbes(probes: ImageProbe[]): { kept: ImageProbe[]; dropped: ImageProbe[] } {
  const kept: ImageProbe[] = [];
  const dropped: ImageProbe[] = [];
  for (const p of probes) {
    const idx = kept.findIndex(
      (k) =>
        imageKey(k.url) === imageKey(p.url) ||
        (k.dhash && p.dhash && hammingDistance(k.dhash, p.dhash) <= DHASH_DUPLICATE)
    );
    if (idx === -1) {
      kept.push(p);
    } else if (p.width * p.height > kept[idx].width * kept[idx].height) {
      dropped.push(kept[idx]);
      kept[idx] = p; // same picture, bigger file
    } else {
      dropped.push(p);
    }
  }
  return { kept, dropped };
}
