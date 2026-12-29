---
status: blocked
type: growth
priority: 2
size: m
created: 2026-12-29
updated: 2026-12-29
needs-owner: "new Search Console exports: Page indexing by reason, Crawl stats, Performance for 28 days"
---
# Check the Google indexing fixes and remove what still blocks pages

Why: a page that Google does not index brings no visitors from search. The Search Console exports
of 2026-11-11 showed 213 URLs "discovered, not indexed" and never crawled, 85 "crawled, not
indexed", and 3 where Google chose another canonical, the home page among them. Fixes went live
the same day (#13, #14); nobody has measured their effect yet.

Done when:
- the new exports are compared with the 2026-11-11 numbers, reason by reason, and the result is
  written in the notes of this task;
- every reason that still keeps pages we want in search out of the index is fixed, or has its own
  task in `docs/backlog/`;
- the home page is indexed under `https://www.baja.kz`.

Notes:
- #13 made product pages cached (ISR) instead of rendered on every request, and redirected the
  public `vercel.app` copy of the site to `www.baja.kz`. #14 gave 158 products that shared texts
  their own descriptions.
- The exports were asked for on 2026-12-11 and have not arrived. In Search Console: Indexing →
  Pages, with the URL list of each reason; Settings → Crawl stats; Performance → Search results,
  last 28 days. The repository is public: do not commit the exports.
- Kazakh and English pages without translated content are `noindex` on purpose
  ([translate-content](2026-12-11-translate-content.md)): do not count them as a fault.
