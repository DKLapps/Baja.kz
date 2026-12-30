---
status: ready
type: chore
priority: 3
size: s
created: 2026-12-30
updated: 2026-12-30
---
# Remove the empty prisma/dev.db

Why: `prisma/dev.db` is an empty file left from the time the project used SQLite. The database is
PostgreSQL, and the file suggests otherwise.

Done when:
- `prisma/dev.db` is not in git and CI is green.

Notes: nothing in the code, the scripts or the workflows reads it (checked 2026-12-30).
