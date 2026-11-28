---
status: idea
type: chore
created: 2026-11-28
updated: 2026-11-28
---
# Theme tokens instead of raw Tailwind colours on public pages

Why: this repository's CLAUDE.md asks for theme tokens in the admin only; on public pages seven
places use raw Tailwind colours, so a theme change misses them. A proposal: the owner decides
whether the token rule (Warehouse guidelines, DES-7) covers the public pages too.

Done when:
- `app/(public)/blog/[slug]/page.tsx`, `app/(public)/contacts/page.tsx`,
  `components/blocks/brand-carousel.tsx`, `components/blocks/youtube-facade.tsx` and
  `components/forms/inquiry-success.tsx` use theme tokens (a WhatsApp/brand green token if the
  green is meant to stay) instead of `bg-green-*`, `text-green-*`, `text-neutral-*`, `bg-red-*`;
- `git grep -E '\b(bg|text|border)-(gray|slate|zinc|neutral|red|green|yellow|blue|orange)-[0-9]{2,3}\b' -- app components`
  finds nothing.

Notes: a proposal from the first guidelines audit (Warehouse `docs/archive/audit-2026-11-28.md`, DES-7).
The WhatsApp button green and the YouTube play-button red are brand colours: keep them as named
tokens rather than dropping them.
