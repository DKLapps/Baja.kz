#!/usr/bin/env npx tsx
/**
 * Write the reviewed Russian product descriptions from
 * scripts/data/descriptions-ru.json into the Product table.
 *
 *   npx tsx scripts/apply-descriptions-ru.ts          # dry run: counts per field
 *   npx tsx scripts/apply-descriptions-ru.ts --apply  # write
 *
 * Pass DATABASE_URL=... for production. Idempotent. Only fields that are empty
 * or still mostly Latin (the scraped English text) are replaced — anything
 * already written in Russian, e.g. edited in the admin, is left alone.
 *
 * The file groups products that share one manufacturer text:
 *   { "translations": [{ "slugs": [...], "description": "...", "shortDescription": "..." }] }
 * Sources were the scraped English descriptions, often cut at 200 chars
 * mid-word; the translations drop the broken tail instead of inventing it.
 */
import { readFileSync } from "fs";
import path from "path";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");
const FILE = path.join(process.cwd(), "scripts", "data", "descriptions-ru.json");

type Translation = { slugs: string[]; description: string; shortDescription: string };

function isMostlyCyrillic(s: string): boolean {
  const cyr = (s.match(/[а-яё]/gi) || []).length;
  const lat = (s.match(/[a-z]/gi) || []).length;
  return cyr > lat;
}

const needsRu = (value: string | null) => !value?.trim() || !isMostlyCyrillic(value);

async function main() {
  const { translations } = JSON.parse(readFileSync(FILE, "utf8")) as { translations: Translation[] };
  const bySlug = new Map<string, Translation>();
  for (const t of translations) for (const slug of t.slugs) bySlug.set(slug, t);

  const products = await prisma.product.findMany({
    where: { slug: { in: [...bySlug.keys()] } },
    select: { id: true, slug: true, description: true, shortDescription: true },
  });

  let desc = 0;
  let short = 0;
  let skipped = 0;
  for (const p of products) {
    const t = bySlug.get(p.slug)!;
    const data: { description?: string; shortDescription?: string } = {};
    if (needsRu(p.description)) data.description = t.description;
    if (needsRu(p.shortDescription)) data.shortDescription = t.shortDescription;
    if (!data.description && !data.shortDescription) {
      skipped++;
      continue;
    }
    if (data.description) desc++;
    if (data.shortDescription) short++;
    if (APPLY) await prisma.product.update({ where: { id: p.id }, data });
  }

  console.log(
    `Products in file: ${bySlug.size} | found in DB: ${products.length}\n` +
      `description → RU: ${desc}\nshortDescription → RU: ${short}\nalready Russian, left alone: ${skipped}`
  );
  console.log(APPLY ? "\nApplied." : "\nDry run — pass --apply to write.");
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
