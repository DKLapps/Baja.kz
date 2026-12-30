---
status: blocked
type: feature
priority: 2
size: m
created: 2026-12-23
updated: 2026-12-28
needs-owner: "whether to notify about new leads, and where: email, Telegram or WhatsApp"
---
# Notify about a new lead

Why: a request from the site's form only appears in `/admin/inquiries`; until someone opens the
page, the customer waits ([domains/leads.md](../domains/leads.md)).

Done when:
- a new lead sends a notification to the channel the owner chose;
- a failed notification does not lose the lead or show the customer an error;
- the message and the logs hold no more personal data than the owner agreed to.

Notes: Telegram is ready and off (`lib/lead-notification.ts`, called from
`server/actions/inquiry.ts` after the row is written). To turn it on, the owner creates a bot with
@BotFather, writes to it once, and puts `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` into Vercel's
environment variables (Production only), then redeploys. For another channel, replace the body of
`notifyNewLead()`; email or WhatsApp needs an account with a mail or WhatsApp Business service.
