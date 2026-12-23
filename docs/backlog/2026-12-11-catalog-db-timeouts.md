---
status: blocked
type: bug
priority: 2
size: m
created: 2026-12-11
updated: 2026-12-23
pr: 21
needs-owner: "accept the few errors that are left and close the task, or ask for another fix"
---
# Stop catalog cache refreshes failing with EAUTHTIMEOUT

Why: since October Vercel logs "revalidating cache with key …" errors on `/catalog`
(`DriverAdapterError: (EAUTHTIMEOUT) timeout while waiting for message`), about a hundred in
the last week. Each one is a failed background refresh of the brands, models, categories or
catalog cache, so visitors keep getting old data. Supavisor logs show the logins stalling half
way through the password exchange, in bursts from the US: the functions run in `iad1`
(Washington) while the database is in `ap-south-1` (Mumbai), so every new connection needs
several slow round trips, and an instance paused after the response leaves its login unfinished.

Done when:
- functions run in `bom1` next to the database (`vercel.json`);
- cached catalog reads retry a dropped connection (`lib/db-retry.ts`) and a stuck connect
  attempt gives up after 10 s (`lib/prisma.ts`);
- a week after deploy, Vercel runtime errors show no new EAUTHTIMEOUT on `/catalog`.

Notes: the first two conditions are in `main` and in production since 2026-12-11 (#21). The third
is not met, though little is left: in the seven days to 2026-12-23 Vercel runtime errors show five
failed background refreshes on `/catalog` (about a hundred a week before the fix), one of them
EAUTHTIMEOUT (2026-12-21) and four "Connection terminated due to connection timeout" (the 10 s
limit from `lib/prisma.ts`). A failed refresh leaves the previous cached data on the page, and a
later visit tries again. The task waits for the owner's choice: accept that rest or go further.
