# Leads (requests from the site)

A lead reaches Baja in one of two ways: a WhatsApp chat or a request form.

**WhatsApp.** The header, the product button and the floating button open a chat with
`WHATSAPP_PHONE`. The site stores nothing about it; analytics gets a `click_whatsapp` event.

**Request form.** `QuickInquiryForm` (name, phone, message) is on the home page, "About" and
"Contacts" in all three languages. The server action `submitQuickInquiry`
(`server/actions/inquiry.ts`) validates it and writes a row with `type: "quick"` and
`status: "new"`, or `"spam"` (below). Analytics gets `submit_inquiry` without the contact details. The code also has
`VehicleRequestForm` (`vehicle_request`) and `submitProductInquiry` (`product_inquiry`); no page
uses either.

## Spam

The spam seen so far comes through a real browser on the home page: a name, a Russian mobile
number and "I may not answer, write to me on WhatsApp", with nothing about a part. `spamReason()`
(`lib/inquiry-spam.ts`) marks a request as spam when any of these holds:

- the hidden field is filled: people never see it, a bot that fills every input does;
- the form was sent within three seconds of appearing;
- the message says only "write to me in a messenger" and the phone is not from Kazakhstan.

Spam is saved with the status `spam`, never dropped: the admin shows it under the "Спам" filter
only, and a request put there by mistake goes back with the status select. The sender sees the
usual thanks. Anything in doubt is a normal request. When new spam gets through, add its shape,
with invented contacts, to `lib/inquiry-spam.test.ts` first.

## Where leads are stored

In the production database (Supabase), table `inquiries` (model `Inquiry` in
`prisma/schema.prisma`): contacts, message, the product or category if any, UTM, status, date.
They are customers' personal data: they never go into the repository, workflow logs or reports.
Nothing deletes them automatically, and the admin has no delete button. Deleting a product or a
category keeps its leads and clears the link. `prisma/seed.ts` empties the table, so it is for a
local database only.

## Who sees them

The signed-in admin, at `/admin/inquiries`: the list with filters by status and type, the details,
and the status (`new` → `in_progress` → `closed`, or `spam`). Besides the admin, whoever has access to the
Supabase project.

The "Новых заявок" number on the dashboard (`/admin`) is not live, see
[the task](../backlog/2026-12-23-admin-dashboard-counts.md). Look at `/admin/inquiries` instead.

## Notifications

Off for now: a lead waits until someone opens `/admin/inquiries`. The code is ready
(`lib/lead-notification.ts`): after a new lead, not spam, is saved, a Telegram bot sends a link to
the admin, without the customer's name, phone or message. It works once `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_CHAT_ID` are set in Vercel, for Production only. A failed notification is logged and
changes nothing for the customer. Where to send is
[the owner's choice](../backlog/2026-12-23-lead-notifications.md).
