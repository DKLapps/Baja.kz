---
status: ready
type: chore
priority: 3
size: s
created: 2026-11-28
updated: 2026-11-28
---
# Theme tokens instead of raw Tailwind colours on public pages

Why: the owner's guidelines (Warehouse `standard/guides/design.md`, rule DES-7) say a site's
colours come only from theme tokens; seven places on public pages use raw Tailwind colours, so a
theme change misses them and dark mode can't adjust them.

Done when:
- `app/(public)/blog/[slug]/page.tsx`, `app/(public)/contacts/page.tsx`,
  `components/blocks/brand-carousel.tsx`, `components/blocks/youtube-facade.tsx` and
  `components/forms/inquiry-success.tsx` use theme tokens (a WhatsApp/brand green token if the
  green is meant to stay) instead of `bg-green-*`, `text-green-*`, `text-neutral-*`, `bg-red-*`;
- `git grep -E '\b(bg|text|border)-(gray|slate|zinc|neutral|red|green|yellow|blue|orange)-[0-9]{2,3}\b' -- app components`
  finds nothing.

Notes: found by the first guidelines audit (Warehouse `docs/archive/audit-2026-11-28.md`, DES-7).
The WhatsApp button green and the YouTube play-button red are brand colours: keep them as named
tokens rather than dropping them.
