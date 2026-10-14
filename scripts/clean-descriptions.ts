/**
 * One-shot cleaner: strip Magento Page Builder CSS artifacts
 * from product shortDescription and description already in DB.
 *
 * Run:
 *   npx tsx scripts/clean-descriptions.ts          # local DB
 *   DATABASE_URL=...prod... npx tsx scripts/clean-descriptions.ts
 *   npx tsx scripts/clean-descriptions.ts --dry    # preview only
 */

import { prisma } from "../lib/prisma";

function clean(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const text = raw
    // Complete CSS rules: `selector{...}` (handle nested braces via non-greedy pass)
    .replace(/[.#*\[][^{}]{0,300}\{[^}]*\}/g, "")
    // Unterminated CSS rules at tail (truncated strings): `selector{...`
    .replace(/[.#*\[][^{}]{0,300}\{[^}]*$/g, "")
    // `<style>` / `<script>` content if any survived
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, "")
    // HTML comments
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .trim();
  // If what's left still looks like CSS debris or is too short, discard
  if (!text || text.length < 15) return null;
  if (/^[.#*\[]|[{}]/.test(text)) return null;
  return text;
}

async function main() {
  const dryRun = process.argv.includes("--dry");
  console.log(dryRun ? "DRY RUN — no writes" : "Writing changes to DB");

  const products = await prisma.product.findMany({
    select: { id: true, name: true, shortDescription: true, description: true },
  });

  let changed = 0;
  let scanned = 0;

  for (const p of products) {
    scanned++;
    const newShort = clean(p.shortDescription);
    const newLong = clean(p.description);

    const shortChanged = newShort !== p.shortDescription;
    const longChanged = newLong !== p.description;

    if (!shortChanged && !longChanged) continue;

    changed++;
    console.log(`\n[${changed}] ${p.name}`);
    if (shortChanged) {
      console.log(
        `  short: ${(p.shortDescription ?? "").slice(0, 60)}… → ${(newShort ?? "").slice(0, 60)}…`
      );
    }
    if (longChanged) {
      console.log(
        `  long:  ${(p.description ?? "").slice(0, 60)}… → ${(newLong ?? "").slice(0, 60)}…`
      );
    }

    if (!dryRun) {
      await prisma.product.update({
        where: { id: p.id },
        data: {
          ...(shortChanged ? { shortDescription: newShort } : {}),
          ...(longChanged ? { description: newLong } : {}),
        },
      });
    }
  }

  console.log(
    `\nScanned: ${scanned} — Changed: ${changed}${dryRun ? " (dry run)" : ""}`
  );
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
