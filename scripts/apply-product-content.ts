#!/usr/bin/env npx tsx
/**
 * Write reviewed product content from scripts/data/product-content.json:
 * description, short description, manufacturer part number (sku) and spec
 * attributes.
 *
 *   npx tsx scripts/apply-product-content.ts          # dry run: what would change
 *   npx tsx scripts/apply-product-content.ts --apply  # write
 *
 * Written for products that shared one description with many others (74
 * King Shocks kits, 11 ICON kits, series variants), which Google reported as
 * "crawled/discovered — not indexed". Each entry carries a `before` snapshot
 * of the fields it replaces; a field is written only while it still equals
 * that snapshot, so anything edited in the admin since is left alone.
 * Pass DATABASE_URL=... for production. Idempotent.
 */
import { createHash } from "crypto";
import { existsSync, readFileSync } from "fs";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");
const FILE = "scripts/data/product-content.json";

type Entry = {
  slug: string;
  before: { descriptionMd5: string; sku: string | null; attributes: Record<string, string> };
  description: string;
  shortDescription: string;
  sku: string | null;
  attributes: { name: string; value: string }[];
};

const md5 = (s: string | null) => createHash("md5").update(s ?? "").digest("hex");

async function main() {
  if (!existsSync(FILE)) {
    console.log(`${FILE} not found — nothing to apply.`);
    return;
  }
  const entries = JSON.parse(readFileSync(FILE, "utf8")) as Entry[];
  const counts = { descriptions: 0, skus: 0, attributes: 0, skipped: 0 };
  for (const e of entries) {
    const p = await prisma.product.findUnique({
      where: { slug: e.slug },
      select: { id: true, sku: true, description: true, attributes: { select: { id: true, name: true, value: true, sortOrder: true } } },
    });
    if (!p) {
      console.log(`skip ${e.slug}: not found`);
      counts.skipped++;
      continue;
    }

    if (md5(p.description) === e.before.descriptionMd5) {
      if (p.description !== e.description) {
        counts.descriptions++;
        if (APPLY) await prisma.product.update({ where: { id: p.id }, data: { description: e.description, shortDescription: e.shortDescription } });
      }
    } else if (p.description !== e.description) {
      console.log(`skip ${e.slug}: description edited since the review`);
      counts.skipped++;
    }

    if (e.sku && p.sku !== e.sku && p.sku === e.before.sku) {
      const taken = await prisma.product.findUnique({ where: { sku: e.sku }, select: { slug: true } });
      if (taken) {
        console.log(`skip ${e.slug}: sku ${e.sku} already belongs to ${taken.slug}`);
      } else {
        console.log(`sku  ${e.slug}: ${p.sku ?? "—"} → ${e.sku}`);
        counts.skus++;
        if (APPLY) await prisma.product.update({ where: { id: p.id }, data: { sku: e.sku } });
      }
    }

    let sortOrder = Math.max(0, ...p.attributes.map((a) => a.sortOrder + 1));
    for (const a of e.attributes) {
      const current = p.attributes.find((x) => x.name === a.name);
      if (current?.value === a.value) continue;
      if (current ? current.value !== e.before.attributes[a.name] : a.name in e.before.attributes) continue;
      counts.attributes++;
      if (!APPLY) continue;
      if (current) await prisma.productAttribute.update({ where: { id: current.id }, data: { value: a.value } });
      else await prisma.productAttribute.create({ data: { productId: p.id, name: a.name, value: a.value, sortOrder: sortOrder++ } });
    }
  }
  console.log(
    `\n${APPLY ? "Wrote" : "Would write"}: ${counts.descriptions} descriptions, ${counts.skus} part numbers, ` +
      `${counts.attributes} attributes; ${counts.skipped} skipped.` + (APPLY ? "" : " Dry run — pass --apply to write.")
  );
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
