# Leads (requests from the site)

A lead reaches Baja in one of two ways: a WhatsApp chat or a request form.

**WhatsApp.** The header, the product button and the floating button open a chat with
`WHATSAPP_PHONE`. The site stores nothing about it; analytics gets a `click_whatsapp` event.

**Request form.** `QuickInquiryForm` (name, phone, message) is on the home page, "About" and
"Contacts" in all three languages. The server action `submitQuickInquiry`
(`server/actions/inquiry.ts`) validates it and writes a row with `type: "quick"`,
`status: "new"`. Analytics gets `submit_inquiry` without the contact details. The code also has
`VehicleRequestForm` (`vehicle_request`) and `submitProductInquiry` (`product_inquiry`); no page
uses either.

## Where leads are stored

In the production database (Supabase), table `inquiries` (model `Inquiry` in
`prisma/schema.prisma`): contacts, message, the product or category if any, UTM, status, date.
They are customers' personal data: they never go into the repository, workflow logs or reports.
Nothing deletes them automatically, and the admin has no delete button. Deleting a product or a
category keeps its leads and clears the link. `prisma/seed.ts` empties the table, so it is for a
local database only.

## Who sees them

The signed-in admin, at `/admin/inquiries`: the list with filters by status and type, the details,
and the status (`new` → `in_progress` → `closed`). Besides the admin, whoever has access to the
Supabase project.

The "Новых заявок" number on the dashboard (`/admin`) is not live, see
[the task](../backlog/2026-12-23-admin-dashboard-counts.md). Look at `/admin/inquiries` instead.

## Nobody is notified

The code sends no email, message or push about a new lead: it waits until someone opens
`/admin/inquiries`. A webhook set up in Supabase itself would not be visible in this repository.
Whether to add a notification is [a task for the owner](../backlog/2026-12-23-lead-notifications.md).
