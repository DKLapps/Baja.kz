/**
 * Russian search synonyms → taxonomy slugs.
 *
 * Product names/descriptions are English (scraped from US sites) while users
 * search in Russian. Category and subcategory names are Russian, so most queries
 * resolve via name matching. This map covers Russian part terms that have no
 * matching category/subcategory name (e.g. "пружина", "лебёдка", "лифт").
 *
 * Keys are lowercase stems (ё normalized to е). A search term matches an entry
 * when the term and the stem share a prefix, so singular/plural forms both hit
 * (e.g. "пружина"/"пружины" → "пружин").
 */
export type SynonymTarget = {
  categorySlugs?: string[];
  subcategorySlugs?: string[];
};

const SYNONYMS: Record<string, SynonymTarget> = {
  // Suspension
  пружин: { categorySlugs: ["suspension"] },
  лифт: { categorySlugs: ["suspension"], subcategorySlugs: ["lift-kits"] },
  байпас: { subcategorySlugs: ["bypass-shocks"] },
  // Lighting — products live under the parent category, precise subcategories are empty
  фар: { categorySlugs: ["lighting"] },
  фонар: { categorySlugs: ["lighting"] },
  лайтбар: { categorySlugs: ["lighting"] },
  противотуман: { categorySlugs: ["lighting"] },
  птф: { categorySlugs: ["lighting"] },
  // Recovery
  лебедк: { categorySlugs: ["recovery"] },
  трос: { categorySlugs: ["recovery"], subcategorySlugs: ["kinetic-ropes"] },
  строп: { categorySlugs: ["recovery"], subcategorySlugs: ["soft-shackles", "kinetic-ropes"] },
  шакл: { subcategorySlugs: ["soft-shackles", "shackle-mounts"] },
  шекл: { subcategorySlugs: ["soft-shackles", "shackle-mounts"] },
  // Expedition — singular query won't substring-match plural subcategory names
  канистр: { subcategorySlugs: ["fuel-cans", "water-cans", "def-cans"] },
  сэнд: { subcategorySlugs: ["traction-boards"] },
};

function normalize(s: string): string {
  return s.toLowerCase().replace(/ё/g, "е");
}

/** Resolve a single search term to taxonomy slugs via the synonym map. */
export function expandSearchTerm(term: string): SynonymTarget | null {
  const t = normalize(term);
  if (t.length < 3) return null;

  const categorySlugs = new Set<string>();
  const subcategorySlugs = new Set<string>();
  let matched = false;

  for (const [stem, target] of Object.entries(SYNONYMS)) {
    if (t.startsWith(stem) || stem.startsWith(t)) {
      matched = true;
      target.categorySlugs?.forEach((s) => categorySlugs.add(s));
      target.subcategorySlugs?.forEach((s) => subcategorySlugs.add(s));
    }
  }

  if (!matched) return null;
  return {
    categorySlugs: categorySlugs.size ? [...categorySlugs] : undefined,
    subcategorySlugs: subcategorySlugs.size ? [...subcategorySlugs] : undefined,
  };
}
