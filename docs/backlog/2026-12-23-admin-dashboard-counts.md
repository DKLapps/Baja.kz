---
status: ready
type: bug
priority: 2
size: s
created: 2026-12-23
updated: 2026-12-23
---
# Show live numbers on the admin dashboard

Why: `/admin` is prerendered at build time (`○ /admin` in the Vercel build log), so "Новых заявок"
and the product counts stay as they were at the last deploy or the last edit that purges the whole
site. A new lead does not change them, and nobody is notified of leads, so the number misleads.

Done when:
- `/admin` is rendered on request (`ƒ /admin` in the build output);
- a new row in `inquiries` changes "Новых заявок" after a page reload.

Notes: `app/admin/page.tsx` reads neither `searchParams` nor cookies, so Next treats it as static.
`/admin/products/new`, `/admin/models/new` and the other `new` pages are static too: check
that their category and brand lists follow edits.
