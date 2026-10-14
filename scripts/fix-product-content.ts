#!/usr/bin/env npx tsx
/**
 * One-off content fixes for products created by the old import script.
 *
 *   npx tsx scripts/fix-product-content.ts          # dry run: print counts
 *   npx tsx scripts/fix-product-content.ts --apply  # write
 *
 * Pass DATABASE_URL=... for production. Idempotent.
 *
 * - shippingNotes "…3-7 дней. Склад в Алматы." contradicted the "Под заказ"
 *   status and the 2–4 week lead time stated on /delivery and in the FAQ.
 * - Auto-generated seoTitle "… купить в Казахстане | AutoParts4x4" (old brand,
 *   identical for same-named products, cut at 70 chars) and the matching
 *   boilerplate seoDescription are cleared so pages build unique ones
 *   (lib/product-text.ts). Only exact matches of the generated text.
 *   Hand-written SEO fields are left untouched.
 */
import { prisma } from "../lib/prisma";
import { isAutoSeoDescription, isAutoSeoTitle } from "../lib/product-text";

const APPLY = process.argv.includes("--apply");

const OLD_SHIPPING = "Доставка по Казахстану 3-7 дней. Склад в Алматы.";
const NEW_SHIPPING =
  "Под заказ из США: 2–4 недели до Алматы, далее транспортной компанией по Казахстану. Точный срок и стоимость доставки подтвердит менеджер.";

async function main() {
  const shipping = { where: { shippingNotes: OLD_SHIPPING, status: { not: "in_stock" } } };

  // SEO fields equal to what the old importer generated for that exact name
  const withSeo = await prisma.product.findMany({
    where: { OR: [{ seoTitle: { not: null } }, { seoDescription: { not: null } }] },
    select: { id: true, name: true, seoTitle: true, seoDescription: true },
  });
  const autoTitleIds = withSeo.filter((p) => p.seoTitle && isAutoSeoTitle(p.name, p.seoTitle)).map((p) => p.id);
  const autoDescIds = withSeo
    .filter((p) => p.seoDescription && isAutoSeoDescription(p.name, p.seoDescription))
    .map((p) => p.id);

  const s = await prisma.product.count(shipping);
  console.log(
    `Shipping notes to fix: ${s}\nAuto SEO titles to clear: ${autoTitleIds.length}\nAuto SEO descriptions to clear: ${autoDescIds.length}`
  );

  if (!APPLY) {
    console.log("\nDry run — pass --apply to write.");
  } else {
    await prisma.$transaction([
      prisma.product.updateMany({ ...shipping, data: { shippingNotes: NEW_SHIPPING } }),
      prisma.product.updateMany({ where: { id: { in: autoTitleIds } }, data: { seoTitle: null } }),
      prisma.product.updateMany({ where: { id: { in: autoDescIds } }, data: { seoDescription: null } }),
    ]);
    console.log("\nApplied.");
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
