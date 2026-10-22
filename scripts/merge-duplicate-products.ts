#!/usr/bin/env npx tsx
/**
 * Merge products the old Google Sheet listed several times (a KC nut set
 * under every light family, a Baja security kit per series) into one.
 *
 *   npx tsx scripts/merge-duplicate-products.ts          # dry run
 *   npx tsx scripts/merge-duplicate-products.ts --apply  # write
 *
 * scripts/data/merged-products.json maps the product that stays to its
 * copies. Attributes whose values differ across a group are joined on the
 * kept product ("Семейство: LP4 Pro, LP6 Pro, LP9 Pro, OnX6+"); the copies
 * are unpublished, not deleted, and next.config.ts 308-redirects their URLs
 * to the kept product. Pass DATABASE_URL=... for production. Idempotent.
 */
import { readFileSync } from "fs";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");
const FILE = "scripts/data/merged-products.json";

async function main() {
  const groups = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, string[]>;
  let attrs = 0;
  let unpublished = 0;
  for (const [keptSlug, copySlugs] of Object.entries(groups)) {
    const select = { id: true, isPublished: true, attributes: { orderBy: { sortOrder: "asc" as const } } };
    const kept = await prisma.product.findUnique({ where: { slug: keptSlug }, select });
    if (!kept) {
      console.log(`skip   ${keptSlug}: not found`);
      continue;
    }
    const copies = await prisma.product.findMany({ where: { slug: { in: copySlugs } }, select: { ...select, slug: true } });

    // union of attribute values, kept product's first
    const values = new Map<string, string[]>();
    for (const a of [kept, ...copies].flatMap((p) => p.attributes)) {
      const list = values.get(a.name) ?? [];
      for (const v of a.value.split(", ")) if (!list.includes(v)) list.push(v);
      values.set(a.name, list);
    }
    for (const [name, list] of values) {
      const value = list.join(", ");
      const current = kept.attributes.find((a) => a.name === name);
      if (current?.value === value) continue;
      attrs++;
      console.log(`attr   ${keptSlug}: ${name} = ${value}`);
      if (!APPLY) continue;
      if (current) await prisma.productAttribute.update({ where: { id: current.id }, data: { value } });
      else await prisma.productAttribute.create({ data: { productId: kept.id, name, value, sortOrder: kept.attributes.length } });
    }

    for (const copy of copies.filter((c) => c.isPublished)) {
      unpublished++;
      console.log(`hide   ${copy.slug} → ${keptSlug}`);
      if (APPLY) await prisma.product.update({ where: { id: copy.id }, data: { isPublished: false } });
    }
  }
  console.log(
    `\n${APPLY ? "Done" : "Would do"}: ${unpublished} copies unpublished, ${attrs} attributes merged.` +
      (APPLY ? "" : " Dry run — pass --apply to write.")
  );
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
