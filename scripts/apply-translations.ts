#!/usr/bin/env npx tsx
/**
 * Write Kazakh/English translations of products and blog posts into their
 * `translations` JSON column (lib/i18n/translations.ts has the shapes).
 *
 *   npx tsx scripts/apply-translations.ts          # dry run: what would change
 *   npx tsx scripts/apply-translations.ts --apply  # write
 *
 * Files: scripts/data/translations/products.json and blog.json, keyed by slug:
 *   { "<slug>": { "sourceMd5": "<md5 of the Russian text>", "kk": {...}, "en": {...} } }
 * sourceMd5 is md5(description) for products and md5(contentMd) for posts at
 * translation time. When the Russian text was edited since, the entry is
 * skipped (the translation would describe the old text) — translate it again.
 * Locales present in an entry replace that locale; other locales are kept.
 * Pass DATABASE_URL=... for production. Idempotent.
 */
import { createHash } from "crypto";
import { existsSync, readFileSync } from "fs";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");
const DIR = "scripts/data/translations";
const LOCALES = ["kk", "en"] as const;

type Entry = { sourceMd5: string } & Partial<Record<(typeof LOCALES)[number], Record<string, unknown>>>;

const md5 = (s: string | null) => createHash("md5").update(s ?? "").digest("hex");

function load(name: string): Record<string, Entry> {
  const file = `${DIR}/${name}`;
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, Entry>) : {};
}

/** Existing translations with the entry's locales replaced; null when nothing changes. */
function merged(current: unknown, entry: Entry): Prisma.InputJsonObject | null {
  const base = current && typeof current === "object" ? { ...(current as Record<string, unknown>) } : {};
  let changed = false;
  for (const l of LOCALES) {
    if (!entry[l]) continue;
    if (JSON.stringify(base[l]) !== JSON.stringify(entry[l])) changed = true;
    base[l] = entry[l];
  }
  return changed ? (base as Prisma.InputJsonObject) : null;
}

async function main() {
  const counts = { products: 0, posts: 0, unchanged: 0, skipped: 0 };

  for (const [slug, entry] of Object.entries(load("products.json"))) {
    const p = await prisma.product.findUnique({ where: { slug }, select: { id: true, description: true, translations: true } });
    if (!p) {
      console.log(`skip product ${slug}: not found`);
      counts.skipped++;
      continue;
    }
    if (md5(p.description) !== entry.sourceMd5) {
      console.log(`skip product ${slug}: Russian description edited since translation`);
      counts.skipped++;
      continue;
    }
    const next = merged(p.translations, entry);
    if (!next) {
      counts.unchanged++;
      continue;
    }
    counts.products++;
    if (APPLY) await prisma.product.update({ where: { id: p.id }, data: { translations: next } });
  }

  for (const [slug, entry] of Object.entries(load("blog.json"))) {
    const post = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true, contentMd: true, translations: true } });
    if (!post) {
      console.log(`skip post ${slug}: not found`);
      counts.skipped++;
      continue;
    }
    if (md5(post.contentMd) !== entry.sourceMd5) {
      console.log(`skip post ${slug}: Russian text edited since translation`);
      counts.skipped++;
      continue;
    }
    const next = merged(post.translations, entry);
    if (!next) {
      counts.unchanged++;
      continue;
    }
    counts.posts++;
    if (APPLY) await prisma.blogPost.update({ where: { id: post.id }, data: { translations: next } });
  }

  console.log(`${APPLY ? "Updated" : "Would update"}: ${counts.products} products, ${counts.posts} posts; unchanged ${counts.unchanged}; skipped ${counts.skipped}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
