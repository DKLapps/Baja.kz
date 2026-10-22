#!/usr/bin/env npx tsx
/**
 * Give existing suspension products the sheet's vehicle text as the
 * "Автомобиль" attribute, which the product heading uses
 * (lib/product-text.ts). Without it, "2.5 Rear Shocks" for Silverado
 * 2007–2018, Silverado 2019+ and 4Runner had identical titles and H1s, and
 * Google folded them into one page as duplicates.
 *
 *   npx tsx scripts/import-products.ts --step=fetch
 *   npx tsx scripts/import-products.ts --step=normalize
 *   npx tsx scripts/sync-vehicle-attribute.ts          # dry run: what would change
 *   npx tsx scripts/sync-vehicle-attribute.ts --apply  # write
 *
 * Pass DATABASE_URL=... for production. Idempotent: adds the attribute as the
 * first one, or updates its value when the sheet changed. A full import writes
 * it too; this script is for databases imported before it existed.
 */
import { existsSync, readFileSync } from "fs";
import { prisma } from "../lib/prisma";
import { VEHICLE_ATTRIBUTE } from "../lib/product-text";

const APPLY = process.argv.includes("--apply");
const FILE = "data/normalized-products.json";

async function main() {
  if (!existsSync(FILE)) throw new Error(`${FILE} not found — run import-products.ts --step=fetch and --step=normalize first.`);
  const sheet = JSON.parse(readFileSync(FILE, "utf8")) as { slug: string; attributes: { name: string; value: string }[] }[];
  const vehicleBySlug = new Map<string, string>();
  for (const p of sheet) {
    const vehicle = p.attributes.find((a) => a.name === VEHICLE_ATTRIBUTE)?.value;
    if (vehicle) vehicleBySlug.set(p.slug, vehicle);
  }

  const products = await prisma.product.findMany({
    where: { slug: { in: [...vehicleBySlug.keys()] } },
    select: { id: true, slug: true, attributes: { select: { id: true, name: true, value: true, sortOrder: true } } },
  });

  let added = 0;
  let updated = 0;
  for (const p of products) {
    const vehicle = vehicleBySlug.get(p.slug)!;
    const current = p.attributes.find((a) => a.name === VEHICLE_ATTRIBUTE);
    if (current?.value === vehicle) continue;
    console.log(`${current ? "update" : "add   "} ${p.slug}: ${vehicle}`);
    if (current) {
      updated++;
      if (APPLY) await prisma.productAttribute.update({ where: { id: current.id }, data: { value: vehicle } });
    } else {
      added++;
      const first = Math.min(0, ...p.attributes.map((a) => a.sortOrder));
      if (APPLY) {
        await prisma.productAttribute.create({
          data: { productId: p.id, name: VEHICLE_ATTRIBUTE, value: vehicle, sortOrder: first - 1 },
        });
      }
    }
  }

  const missing = vehicleBySlug.size - products.length;
  console.log(
    `\n${APPLY ? "Wrote" : "Would write"}: ${added} added, ${updated} updated; ` +
      `${products.length - added - updated} already up to date; ${missing} sheet rows without a product.` +
      (APPLY ? "" : " Dry run — pass --apply to write.")
  );
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
