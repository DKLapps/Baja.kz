/**
 * Translate product descriptions EN → RU via the DeepL API.
 *
 * Usage:
 *   DEEPL_API_KEY=... npx tsx scripts/translate-descriptions.ts --dry      # preview, no writes
 *   DEEPL_API_KEY=... npx tsx scripts/translate-descriptions.ts            # apply
 *   DEEPL_API_KEY=... npx tsx scripts/translate-descriptions.ts --limit=10 # only first N products
 *
 * Pass DATABASE_URL=... to target production. Idempotent: products whose text
 * is already mostly Cyrillic are skipped, so it is safe to re-run.
 */
import { readFileSync, existsSync } from "fs";
import { prisma } from "../lib/prisma";
import pLimit from "p-limit";

// tsx does not auto-load .env — load it so DEEPL_API_KEY is available.
// Existing process.env values (e.g. inline DATABASE_URL=) take precedence.
function loadEnv(path = ".env") {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (!m || m[1] in process.env) continue;
    let v = m[2].trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    )
      v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}
loadEnv();

const DRY = process.argv.includes("--dry");
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const LIMIT = limitArg ? parseInt(limitArg.split("=")[1], 10) : undefined;

const KEY = process.env.DEEPL_API_KEY;
const ENDPOINT = KEY?.endsWith(":fx")
  ? "https://api-free.deepl.com/v2/translate"
  : "https://api.deepl.com/v2/translate";

const CHUNK = 40; // texts per DeepL request
const CONCURRENCY = 3;

function isMostlyCyrillic(s: string): boolean {
  const cyr = (s.match(/[а-яё]/gi) || []).length;
  const lat = (s.match(/[a-z]/gi) || []).length;
  return cyr > lat;
}

async function deeplTranslate(texts: string[]): Promise<string[]> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: texts,
      source_lang: "EN",
      target_lang: "RU",
      tag_handling: "html",
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`DeepL ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = (await res.json()) as { translations: { text: string }[] };
  return data.translations.map((t) => t.text);
}

type Item = { productId: string; field: "description" | "shortDescription"; text: string };

async function main() {
  if (!KEY && !DRY) {
    console.error("Missing DEEPL_API_KEY. Add it to .env, then re-run.");
    process.exit(1);
  }

  const products = await prisma.product.findMany({
    where: {
      OR: [{ description: { not: null } }, { shortDescription: { not: null } }],
    },
    select: { id: true, slug: true, description: true, shortDescription: true },
    ...(LIMIT ? { take: LIMIT } : {}),
  });

  // Collect only the fields that still need translating (English text)
  const items: Item[] = [];
  for (const p of products) {
    if (p.description && !isMostlyCyrillic(p.description))
      items.push({ productId: p.id, field: "description", text: p.description });
    if (p.shortDescription && !isMostlyCyrillic(p.shortDescription))
      items.push({ productId: p.id, field: "shortDescription", text: p.shortDescription });
  }

  const totalChars = items.reduce((n, i) => n + i.text.length, 0);
  console.log(
    `Products: ${products.length} | fields to translate: ${items.length} | chars: ${totalChars.toLocaleString()} | endpoint: ${ENDPOINT}${DRY ? " | DRY RUN" : ""}`
  );
  if (items.length === 0) {
    console.log("Nothing to translate (all already Russian).");
    return;
  }
  if (DRY) {
    console.log("Dry run — no API calls, no writes. Re-run without --dry to apply.");
    return;
  }

  // Translate in chunks, then write back per product
  const chunks: Item[][] = [];
  for (let i = 0; i < items.length; i += CHUNK) chunks.push(items.slice(i, i + CHUNK));

  const limit = pLimit(CONCURRENCY);
  const updates = new Map<string, { description?: string; shortDescription?: string }>();
  let done = 0;

  await Promise.all(
    chunks.map((chunk) =>
      limit(async () => {
        const translated = await deeplTranslate(chunk.map((c) => c.text));
        chunk.forEach((item, i) => {
          const u = updates.get(item.productId) ?? {};
          u[item.field] = translated[i];
          updates.set(item.productId, u);
        });
        done += chunk.length;
        console.log(`  translated ${done}/${items.length}`);
      })
    )
  );

  let written = 0;
  for (const [productId, data] of updates) {
    await prisma.product.update({ where: { id: productId }, data });
    written++;
  }
  console.log(`Done. Updated ${written} products.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
