#!/usr/bin/env npx tsx
/**
 * Audit and repair product photos: wrong images, duplicates, junk, low-res.
 *
 *   npx tsx scripts/fix-product-images.ts                 # dry run → data/image-report.{json,md}
 *   npx tsx scripts/fix-product-images.ts --apply         # write changes to the DB
 *   npx tsx scripts/fix-product-images.ts --brand=rigid-industries --limit=5
 *   npx tsx scripts/fix-product-images.ts --no-refetch    # only clean what is in the DB
 *   npx tsx scripts/fix-product-images.ts --apply-report  # write exactly the reviewed
 *                                                         # data/image-report.json (no re-scrape)
 *   npx tsx scripts/fix-product-images.ts --apply-report --report=scripts/data/x.json --dry
 *                                                         # count what a reviewed report would write
 *
 * Pass DATABASE_URL=... to target production. Source URLs come from the
 * Google Sheet: run `import-products.ts --step=fetch` and `--step=normalize`
 * first (cheap, no scraping) so data/normalized-products.json exists.
 * Baja Designs and Bilstein pages block scripts; their galleries are
 * pre-extracted in scripts/data/image-sources.json (used automatically).
 * FIRECRAWL_API_KEY lets the extractor read such pages live. KC HiLiTES also
 * blocks image downloads (Cloudflare 403), so its photos cannot be hotlinked
 * at all — they need to be uploaded to our own storage.
 *
 * Per product:
 *   1. Download every current image; drop broken, junk (logos/badges/banners),
 *      low-res, renditions of the same file and visual duplicates (dHash),
 *      and photos not on a white background (lifestyle shots, beam patterns,
 *      infographics) — those stay only when the product has nothing on white.
 *   2. Drop "generic" images shared by many unrelated products (site banners).
 *   3. Re-fetch the product's own gallery from the manufacturer with the
 *      strict extractor (scripts/lib/product-images.ts) and run the same checks.
 *   4. Final set = manufacturer gallery if found, else the cleaned current set.
 *      Manufacturer order is kept (first = main photo on white background).
 * Never adds an image that failed the checks; never touches a product whose
 * result would be identical.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import pLimit from "p-limit";
import { prisma } from "../lib/prisma";
import { productHeading } from "../lib/product-text";
import {
  MAX_IMAGES_PER_PRODUCT,
  MIN_IMAGE_SIDE,
  dedupeProbes,
  extractProductImages,
  hammingDistance,
  imageKey,
  judgeImage,
  probeImage,
  toHttps,
  type ImageProbe,
  type ImageVerdict,
} from "./lib/product-images";

// ─── CLI ────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const REFETCH = !args.includes("--no-refetch");
const arg = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const LIMIT = arg("limit") ? Number(arg("limit")) : undefined;
const BRAND = arg("brand");
const SOURCE_FILE = arg("source") ?? "data/normalized-products.json";
const PROBE_CACHE_FILE = "data/image-probe-cache.json";
const REPORT_FILE = "data/image-report.json";
/** Reviewed report for --apply-report (e.g. one computed where all manufacturer sites load). */
const REVIEWED_FILE = arg("report") ?? REPORT_FILE;
/**
 * Pre-extracted galleries for sites that block scripts (Baja Designs, KC
 * HiLiTES, Bilstein): slug → image URLs. Checked into the repo, so these
 * products get photos without a Firecrawl key. Built from manufacturer pages
 * with the same extractor (scripts/lib/product-images.ts).
 */
const CURATED_FILE = arg("curated") ?? "scripts/data/image-sources.json";
/** An image on more products than this, across different product names, is a site-wide asset. */
const GENERIC_MIN_PRODUCTS = 6;

// ─── Probe cache (re-runs don't re-download) ────────────────────────────────

const probeCache: Record<string, ImageProbe & { at: number }> = existsSync(PROBE_CACHE_FILE)
  ? JSON.parse(readFileSync(PROBE_CACHE_FILE, "utf8"))
  : {};
const probeLimit = pLimit(6);
const probeInFlight = new Map<string, Promise<ImageProbe>>();

function probe(url: string): Promise<ImageProbe> {
  const cached = probeCache[url];
  // entries cached before background detection existed are probed again
  if (cached && cached.background !== undefined && Date.now() - cached.at < 7 * 86400_000) return Promise.resolve(cached);
  if (!probeInFlight.has(url)) {
    probeInFlight.set(
      url,
      probeLimit(async () => {
        const p = await probeImage(url);
        probeCache[url] = { ...p, at: Date.now() };
        return p;
      })
    );
  }
  return probeInFlight.get(url)!;
}

// ─── Types ──────────────────────────────────────────────────────────────────

type ImageNote = { url: string; verdict: ImageVerdict | "duplicate" | "generic" | "replaced"; size?: string };

type ProductResult = {
  slug: string;
  name: string;
  brand: string;
  before: string[];
  after: string[];
  removed: ImageNote[];
  source: string; // where the final images came from
  lowresOnly: boolean; // only < MIN_IMAGE_SIDE photos exist — needs a better photo
  offWhiteOnly: boolean; // no photo on white exists — needs one
  method?: string;
  sourceUrl?: string | null;
  changed: boolean;
};

// ─── Main ───────────────────────────────────────────────────────────────────

/** Write a previously generated (and reviewed) report — no network access. */
async function applyReport() {
  if (!existsSync(REVIEWED_FILE)) throw new Error(`${REVIEWED_FILE} not found — run a dry run first.`);
  const dry = args.includes("--dry");
  const report = JSON.parse(readFileSync(REVIEWED_FILE, "utf8")) as Pick<ProductResult, "slug" | "before" | "after" | "changed">[];
  let written = 0;
  let skipped = 0;
  for (const r of report.filter((x) => x.changed)) {
    const product = await prisma.product.findUnique({
      where: { slug: r.slug },
      select: {
        id: true,
        name: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], select: { url: true } },
        compatibilities: { select: { model: { select: { displayName: true } }, yearFrom: true, yearTo: true } },
      },
    });
    // Skip products edited since the report was made (e.g. photos set in admin)
    if (!product || JSON.stringify(product.images.map((i) => i.url)) !== JSON.stringify(r.before)) {
      skipped++;
      continue;
    }
    if (!dry) await writeImages(product, r.after);
    written++;
  }
  console.log(
    `${dry ? "Would apply" : "Applied"} ${written} products from ${REVIEWED_FILE}; skipped ${skipped} changed since the report.`
  );
  await prisma.$disconnect();
}

async function writeImages(
  product: { id: string; name: string; compatibilities: Parameters<typeof productHeading>[0]["compatibilities"] },
  urls: string[]
) {
  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId: product.id } }),
    prisma.productImage.createMany({
      data: urls.map((url, i) => ({
        productId: product.id,
        url,
        alt: `${productHeading(product)} — фото ${i + 1}`,
        sortOrder: i,
        isPrimary: i === 0,
      })),
    }),
  ]);
}

async function main() {
  if (args.includes("--apply-report")) return applyReport();
  const sourceBySlug = new Map<string, string>();
  if (existsSync(SOURCE_FILE)) {
    for (const p of JSON.parse(readFileSync(SOURCE_FILE, "utf8")) as { slug: string; sourceUrl: string | null }[]) {
      if (p.sourceUrl) sourceBySlug.set(p.slug, p.sourceUrl);
    }
  } else if (REFETCH) {
    console.warn(`⚠ ${SOURCE_FILE} not found — re-fetch disabled. Run import-products.ts --step=fetch and --step=normalize.`);
  }

  const curated: Record<string, { images: string[]; method: string; page?: string }> = existsSync(CURATED_FILE)
    ? JSON.parse(readFileSync(CURATED_FILE, "utf8"))
    : {};

  const products = await prisma.product.findMany({
    where: BRAND ? { productBrand: { slug: BRAND } } : undefined,
    select: {
      id: true,
      slug: true,
      name: true,
      sku: true,
      productBrand: { select: { slug: true } },
      compatibilities: { select: { model: { select: { displayName: true } }, yearFrom: true, yearTo: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], select: { url: true } },
    },
    orderBy: { slug: "asc" },
    take: LIMIT,
  });
  console.log(`\n${products.length} products${BRAND ? ` (brand ${BRAND})` : ""}, mode: ${APPLY ? "APPLY" : "dry run"}\n`);

  // 1. Probe all current images
  const allCurrent = [...new Set(products.flatMap((p) => p.images.map((i) => i.url)))];
  console.log(`Probing ${allCurrent.length} current image URLs…`);
  await Promise.all(allCurrent.map(probe));

  // 2. Site-wide images: same picture on many products with different names
  const namesByKey = new Map<string, Set<string>>();
  const keyOf = (p: ImageProbe) => (p.dhash ? `h:${p.dhash}` : `k:${imageKey(p.url)}`);
  for (const product of products) {
    for (const img of product.images) {
      const p = probeCache[img.url];
      if (!p?.ok) continue;
      const k = keyOf(p);
      if (!namesByKey.has(k)) namesByKey.set(k, new Set());
      namesByKey.get(k)!.add(product.name);
    }
  }
  const genericHashes = [...namesByKey]
    .filter(([, names]) => names.size >= GENERIC_MIN_PRODUCTS)
    .map(([k]) => k);
  // URL identities of the generic images, for checking fresh galleries
  const genericUrlKeys = new Set(
    Object.values(probeCache)
      .filter((p) => p.ok && genericHashes.includes(keyOf(p)))
      .map((p) => imageKey(p.url))
  );
  const isGeneric = (p: ImageProbe, source: "current" | "gallery" | "weak") => {
    // A product's own gallery (Shopify JSON, Magento gallery) is trusted: the
    // old scraper spread e.g. the 50" bar photo over every E-Series product,
    // which makes it look "site-wide" although it is right for its owner.
    if (source === "gallery") return false;
    // og:image / JSON-LD of a non-product page: reject known site-wide files
    if (source === "weak") return genericUrlKeys.has(imageKey(p.url));
    const k = keyOf(p);
    if (genericHashes.includes(k)) return true;
    // near-identical to a known generic image
    return !!p.dhash && genericHashes.some((g) => g.startsWith("h:") && hammingDistance(g.slice(2), p.dhash!) <= 3);
  };
  console.log(`Site-wide images detected: ${genericHashes.length}`);

  /**
   * Run all checks on an ordered URL list. rank: 3 = sharp photos on white,
   * 2 = low-res only, 1 = nothing on white (sharp off-white shots kept so the
   * product isn't left without photos), 0 = nothing usable.
   */
  async function clean(
    urls: string[],
    source: "current" | "gallery" | "weak" = "current"
  ): Promise<{ kept: ImageProbe[]; removed: ImageNote[]; rank: number }> {
    const removed: ImageNote[] = [];
    const probes = await Promise.all([...new Set(urls)].map(probe));
    const tiers: ImageProbe[][] = [[], [], []]; // ok, lowres, background
    for (const p of probes) {
      const verdict = judgeImage(p);
      const size = p.ok ? `${p.width}×${p.height}` : undefined;
      const tier = verdict === "ok" ? 0 : verdict === "lowres" ? 1 : verdict === "background" && Math.min(p.width, p.height) >= MIN_IMAGE_SIDE ? 2 : -1;
      if (tier < 0) removed.push({ url: p.url, verdict, size });
      else if (isGeneric(p, source)) removed.push({ url: p.url, verdict: "generic", size });
      else tiers[tier].push(p);
    }
    // Low-res photos only when nothing sharp exists (King Shocks hosts 300×200 max),
    // photos off white only when nothing on white exists
    const best = tiers.findIndex((t) => t.length > 0);
    tiers.forEach((t, i) => {
      if (best >= 0 && i !== best) for (const p of t) removed.push({ url: p.url, verdict: judgeImage(p), size: `${p.width}×${p.height}` });
    });
    const { kept, dropped } = dedupeProbes(best >= 0 ? tiers[best] : []);
    for (const d of dropped) removed.push({ url: d.url, verdict: "duplicate", size: `${d.width}×${d.height}` });
    return { kept: kept.slice(0, MAX_IMAGES_PER_PRODUCT), removed, rank: best >= 0 ? 3 - best : 0 };
  }

  // 3. Per product: clean current, re-fetch from manufacturer, decide
  const results: ProductResult[] = [];
  const productLimit = pLimit(3);
  let done = 0;
  await Promise.all(
    products.map((product) =>
      productLimit(async () => {
        const before = product.images.map((i) => i.url);
        const current = await clean(before);
        const sourceUrl = sourceBySlug.get(product.slug) ?? null;

        let after = current.kept;
        let rank = current.rank;
        let source = before.length ? "cleaned-current" : "none";
        let method: string | undefined;

        const curatedEntry = curated[product.slug];
        const extraction = curatedEntry
          ? { images: curatedEntry.images, method: `curated:${curatedEntry.method}` }
          : REFETCH && sourceUrl
            ? await extractProductImages(sourceUrl, product)
            : null;
        if (extraction) {
          method = extraction.method;
          if (extraction.images.length) {
            // og:image / JSON-LD can come from a listing page; galleries cannot
            const weak = /(^|→|:)(og-image|json-ld)$/.test(extraction.method);
            const fresh = await clean(extraction.images, weak ? "weak" : "gallery");
            // Prefer the manufacturer's own gallery when it yields anything
            // usable — unless the cleaned current set is better (sharp, on white)
            if (fresh.rank > 0 && fresh.rank >= current.rank) {
              after = fresh.kept;
              rank = fresh.rank;
              source = "manufacturer";
            }
          }
        }

        const afterUrls = after.map((p) => toHttps(p.url));
        const removed = current.removed.concat(
          before
            .filter((u) => !afterUrls.includes(toHttps(u)) && !current.removed.some((r) => r.url === u))
            .map((u) => ({ url: u, verdict: "replaced" as const }))
        );
        results.push({
          slug: product.slug,
          name: product.name,
          brand: product.productBrand?.slug ?? "—",
          before,
          after: afterUrls,
          removed,
          source,
          method,
          sourceUrl,
          lowresOnly: rank === 2,
          offWhiteOnly: rank === 1,
          changed: JSON.stringify(before) !== JSON.stringify(afterUrls),
        });

        if (APPLY && JSON.stringify(before) !== JSON.stringify(afterUrls)) {
          await writeImages(product, afterUrls);
        }

        done++;
        if (done % 20 === 0) {
          console.log(`  ${done}/${products.length}`);
          writeFileSync(PROBE_CACHE_FILE, JSON.stringify(probeCache));
        }
      })
    )
  );

  mkdirSync("data", { recursive: true });
  writeFileSync(PROBE_CACHE_FILE, JSON.stringify(probeCache));
  results.sort((a, b) => a.brand.localeCompare(b.brand) || a.slug.localeCompare(b.slug));
  writeFileSync(REPORT_FILE, JSON.stringify(results, null, 2));
  writeFileSync("data/image-report.md", renderReport(results));

  // Console summary
  const s = summarize(results);
  console.table(s.byBrand);
  console.log(`
Images before: ${s.imagesBefore}  →  after: ${s.imagesAfter}
Products with photos: ${s.withBefore} → ${s.withAfter} of ${results.length}
Removed: ${Object.entries(s.removedByVerdict).map(([k, v]) => `${k} ${v}`).join(", ")}
Products changed: ${s.changed}${APPLY ? " (written to DB)" : " (dry run — nothing written; use --apply)"}
Report: data/image-report.md
`);
  await prisma.$disconnect();
}

function summarize(results: ProductResult[]) {
  const byBrand: Record<string, { products: number; withPhotoBefore: number; withPhotoAfter: number; imgsBefore: number; imgsAfter: number; fromManufacturer: number; lowresOnly: number; offWhiteOnly: number }> = {};
  const removedByVerdict: Record<string, number> = {};
  for (const r of results) {
    const b = (byBrand[r.brand] ??= { products: 0, withPhotoBefore: 0, withPhotoAfter: 0, imgsBefore: 0, imgsAfter: 0, fromManufacturer: 0, lowresOnly: 0, offWhiteOnly: 0 });
    b.products++;
    if (r.before.length) b.withPhotoBefore++;
    if (r.after.length) b.withPhotoAfter++;
    b.imgsBefore += r.before.length;
    b.imgsAfter += r.after.length;
    if (r.source === "manufacturer") b.fromManufacturer++;
    if (r.lowresOnly) b.lowresOnly++;
    if (r.offWhiteOnly) b.offWhiteOnly++;
    for (const x of r.removed) removedByVerdict[x.verdict] = (removedByVerdict[x.verdict] ?? 0) + 1;
  }
  return {
    byBrand,
    removedByVerdict,
    imagesBefore: results.reduce((n, r) => n + r.before.length, 0),
    imagesAfter: results.reduce((n, r) => n + r.after.length, 0),
    withBefore: results.filter((r) => r.before.length).length,
    withAfter: results.filter((r) => r.after.length).length,
    changed: results.filter((r) => r.changed).length,
  };
}

function renderReport(results: ProductResult[]): string {
  const s = summarize(results);
  const lines: string[] = [
    `# Product image report`,
    ``,
    `Generated ${new Date().toISOString()} — ${APPLY ? "applied to DB" : "dry run"}.`,
    ``,
    `- Images: ${s.imagesBefore} → ${s.imagesAfter}`,
    `- Products with at least one photo: ${s.withBefore} → ${s.withAfter} of ${results.length}`,
    `- Products changed: ${s.changed}`,
    `- Removed by reason: ${Object.entries(s.removedByVerdict).map(([k, v]) => `${k}: ${v}`).join(", ")}`,
    ``,
    `| Brand | Products | With photo before | With photo after | Images before | Images after | From manufacturer gallery | Low-res only | Not on white |`,
    `|---|---|---|---|---|---|---|---|---|`,
    ...Object.entries(s.byBrand).map(
      ([b, v]) => `| ${b} | ${v.products} | ${v.withPhotoBefore} | ${v.withPhotoAfter} | ${v.imgsBefore} | ${v.imgsAfter} | ${v.fromManufacturer} | ${v.lowresOnly} | ${v.offWhiteOnly} |`
    ),
    ``,
    `## Low-res only (${results.filter((r) => r.lowresOnly).length})`,
    ``,
    `Correct photo, but the manufacturer only hosts < 500 px. Replace with a better shot when possible.`,
    ``,
    ...results.filter((r) => r.lowresOnly).map((r) => `- ${r.brand} — ${r.name} (\`${r.slug}\`): ${r.after[0]}`),
    ``,
    `## No photo on white (${results.filter((r) => r.offWhiteOnly).length})`,
    ``,
    `Galleries are white-background only; these products keep their off-white shots until a white one is added to scripts/data/image-sources.json.`,
    ``,
    ...results.filter((r) => r.offWhiteOnly).map((r) => `- ${r.brand} — ${r.name} (\`${r.slug}\`): ${r.after[0]}`),
    ``,
    `## Products still without photos (${results.filter((r) => !r.after.length).length})`,
    ``,
    `Need a manual photo (admin → product → images) or FIRECRAWL_API_KEY for blocked sites.`,
    ``,
    `| Brand | Product | Source URL | Extractor result |`,
    `|---|---|---|---|`,
    ...results
      .filter((r) => !r.after.length)
      .map((r) => `| ${r.brand} | ${r.name} (\`${r.slug}\`) | ${r.sourceUrl ?? "—"} | ${r.method ?? "—"} |`),
    ``,
    `## Changed products`,
    ``,
  ];
  for (const r of results.filter((x) => x.changed)) {
    lines.push(`### ${r.name} — \`${r.slug}\``);
    lines.push(`${r.before.length} → ${r.after.length} images, source: ${r.source}${r.method ? ` (${r.method})` : ""}`);
    if (r.removed.length) {
      lines.push(`Removed: ${r.removed.map((x) => `${x.verdict}${x.size ? ` ${x.size}` : ""} ${x.url}`).join("; ")}`);
    }
    if (r.after.length) lines.push(`New primary: ${r.after[0]}`);
    lines.push("");
  }
  return lines.join("\n");
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
