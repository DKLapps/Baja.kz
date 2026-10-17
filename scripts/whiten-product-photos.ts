#!/usr/bin/env npx tsx
/**
 * Product galleries show photos on a white background only. Manufacturer
 * studio shots on a plain light-grey backdrop (RotopaX, some KC/Diode/Rigid)
 * are kept by replacing that backdrop with pure white; lifestyle shots,
 * beam-pattern photos, infographics and close-ups are dropped by
 * fix-product-images (judgeImage → "background").
 *
 *   npx tsx scripts/whiten-product-photos.ts          # dry run: list what would be whitened
 *   npx tsx scripts/whiten-product-photos.ts --apply  # write WebP copies + image-sources.json
 *
 * Reads the products' current photos from DATABASE_URL (a local copy of
 * production is enough). Whitened copies go to
 * public/images/products/<brand>/w-<hash>.webp, and each affected product gets
 * an image-sources.json entry with its gallery in the original order, grey
 * shots swapped for the white copies. Files named w-<hash>.webp are trusted
 * by judgeImage (white products such as water packs keep their light studio
 * backdrop — on pure white they would disappear). Then run
 * fix-product-images.ts, which uses those entries first and drops whatever is
 * still not on white.
 */
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import sharp from "sharp";
import { prisma } from "../lib/prisma";
import { imageBackground, toHttps } from "./lib/product-images";

const APPLY = process.argv.includes("--apply");
const SOURCES = "scripts/data/image-sources.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

async function load(url: string): Promise<Buffer | null> {
  if (url.startsWith("/") && !url.startsWith("//")) {
    const file = path.join("public", url);
    return existsSync(file) ? readFileSync(file) : null;
  }
  const res = await fetch(toHttps(url), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}

/**
 * Flood-fill the backdrop from the image border (neighbouring pixels must be
 * light, unsaturated and close in brightness), paint it white and feather the
 * product edge. White products on a light backdrop would be eaten by the fill,
 * so their light studio shot is kept unchanged (kept: true). Returns null for
 * crops (the product touches three or more edges) or when the result still
 * isn't white.
 */
async function whiten(buf: Buffer): Promise<{ webp: Buffer; kept: boolean } | null> {
  const { data, info } = await sharp(buf, { failOn: "none" })
    .flatten({ background: "#ffffff" })
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, n = w * h;
  const lum = new Float32Array(n), sat = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    sat[i] = Math.max(r, g, b) - Math.min(r, g, b);
  }
  const k = Math.max(4, Math.round(Math.min(w, h) * 0.06));
  const cornerMeans = [[0, 0], [w - k, 0], [0, h - k], [w - k, h - k]].map(([x0, y0]) => {
    let s = 0;
    for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) s += lum[y * w + x];
    return s / (k * k);
  });
  const bgMin = Math.min(...cornerMeans) - 18;
  const bgLike = (i: number) => lum[i] >= bgMin && sat[i] <= 24;

  const mask = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0, tail = 0;
  const seed = (i: number) => {
    if (!mask[i] && bgLike(i)) {
      mask[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  while (head < tail) {
    const i = queue[head++], x = i % w, y = (i / w) | 0;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
      if (j < 0 || mask[j] || !bgLike(j) || Math.abs(lum[j] - lum[i]) > 5) continue;
      mask[j] = 1;
      queue[tail++] = j;
    }
  }

  // product bounding box: a crop reaches three or more edges
  let minX = w, minY = h, maxX = -1, maxY = -1, product = 0;
  for (let i = 0; i < n; i++) {
    if (mask[i]) continue;
    product++;
    const x = i % w, y = (i / w) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const edges = [minX <= 1, minY <= 1, maxX >= w - 2, maxY >= h - 2].filter(Boolean).length;
  if (edges >= 3) return null;

  const out = Buffer.from(data);
  if (product / n < 0.08) {
    // The fill ate the product: a white product (water pack) on a light
    // backdrop. On pure white it would vanish, so keep the studio shot as is.
    return { webp: await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 82 }).toBuffer(), kept: true };
  } else {
    for (let i = 0; i < n; i++) if (mask[i]) out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = 255;
    // feather product-edge pixels that are close to the old backdrop
    for (let i = 0; i < n; i++) {
      if (mask[i] || sat[i] > 30) continue;
      const x = i % w, y = (i / w) | 0;
      const nearBg = (x > 0 && mask[i - 1]) || (x < w - 1 && mask[i + 1]) || (y > 0 && mask[i - w]) || (y < h - 1 && mask[i + w]);
      if (!nearBg) continue;
      const t = Math.max(0, Math.min(1, (lum[i] - (bgMin - 40)) / 40));
      for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(out[i * 3 + c] * (1 - t) + 255 * t);
    }
  }
  const webp = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 82 }).toBuffer();
  return (await imageBackground(webp)) === "white" ? { webp, kept: false } : null;
}

async function main() {
  const sources: Record<string, { images: string[]; method: string; page?: string }> = JSON.parse(readFileSync(SOURCES, "utf8"));
  const products = await prisma.product.findMany({
    select: {
      slug: true,
      productBrand: { select: { slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], select: { url: true } },
    },
  });

  const done = new Map<string, string | null>(); // source URL → white copy (null = not whitenable)
  let changed = 0;
  for (const p of products) {
    const urls = p.images.map((i) => i.url);
    const next: string[] = [];
    let swapped = false;
    for (const url of urls) {
      if (!done.has(url)) {
        const buf = await load(url);
        let copy: string | null = null;
        if (buf && (await imageBackground(buf)) === "studio") {
          const white = await whiten(buf);
          if (white) {
            const brand = p.productBrand?.slug ?? "other";
            copy = `/images/products/${brand}/w-${createHash("sha1").update(url).digest("hex").slice(0, 12)}.webp`;
            if (APPLY) {
              mkdirSync(path.join("public", path.dirname(copy)), { recursive: true });
              writeFileSync(path.join("public", copy), white.webp);
            }
          }
          console.log(`${white ? (white.kept ? "keep  " : "whiten") : "skip  "} ${p.slug}  ${url.slice(0, 90)}`);
        }
        done.set(url, copy);
      }
      const copy = done.get(url);
      next.push(copy ?? url);
      if (copy) swapped = true;
    }
    if (!swapped) continue;
    changed++;
    sources[p.slug] = { images: next, method: "whitened", page: sources[p.slug]?.page };
  }

  if (APPLY) {
    const sorted = Object.fromEntries(Object.entries(sources).sort(([a], [b]) => a.localeCompare(b)));
    // Self-hosted originals stay: the live DB references them until the new
    // galleries are applied.
    writeFileSync(SOURCES, JSON.stringify(sorted, null, 1) + "\n");
  }
  const whitened = [...done.values()].filter(Boolean).length;
  console.log(`\nWhitened ${whitened} photos, ${changed} products updated${APPLY ? "" : " (dry run — pass --apply to write)"}.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
