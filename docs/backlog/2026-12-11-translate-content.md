---
status: ready
type: content
priority: 2
size: m
created: 2026-12-11
updated: 2026-12-11
---
# Translate site content into Kazakh and English

Why: the kk/en versions show translated interface, but product descriptions, blog posts and the
model/brand/category landing copy are still Russian, so those kk/en pages are `noindex` and stay
out of the sitemap.

Done when:
- `lib/content/model-content.{kk,en}.ts`, `brand-content.{kk,en}.ts`, `category-content.{kk,en}.ts`
  hold translations of every entry of the Russian copy;
- `scripts/data/translations/products.json` has kk and en for every published product
  (name, short description, description, attribute names/values) and `blog.json` for every post;
- the Production data workflow `translations` task applied them, and `/sitemap.xml` lists the kk/en URLs.

Notes: ~354 products (~411k characters of descriptions), 10 posts (~52k), ~120k of landing
copy; translate in batches (a brand or two per session) until done. Kazakh text should get a native speaker's read before it is
promoted. Decision: [decisions/2026-12-11-translations-in-database.md](../decisions/2026-12-11-translations-in-database.md).
