---
status: blocked
type: feature
priority: 2
size: m
created: 2026-12-23
updated: 2026-12-23
needs-owner: "whether to notify about new leads, and where: email, Telegram or WhatsApp"
---
# Notify about a new lead

Why: a request from the site's form only appears in `/admin/inquiries`; until someone opens the
page, the customer waits ([domains/leads.md](../domains/leads.md)).

Done when:
- a new lead sends a notification to the channel the owner chose;
- a failed notification does not lose the lead or show the customer an error;
- the message and the logs hold no more personal data than the owner agreed to.

Notes: the place is `server/actions/inquiry.ts`, after the row is written. A key for the service
goes into Vercel's environment variables, which is the owner's step.
