# AutoParts4x4

Auto parts catalog for US pickups/SUVs targeting Kazakhstan market. Russian-language content, lead generation via WhatsApp.

## Commands

```bash
npm run dev          # Next.js dev server with Turbopack (port 3000)
npm run build        # prisma generate + next build
npm run lint         # ESLint
npx prisma db push   # Push schema to database
npx prisma studio    # Database GUI (port 5555)
```

### Product Import Pipeline

```bash
npx tsx scripts/import-products.ts --step=fetch      # Download CSV from Google Sheets
npx tsx scripts/import-products.ts --step=normalize   # Normalize to unified format
npx tsx scripts/import-products.ts --step=scrape      # Scrape images/descriptions from manufacturer sites
npx tsx scripts/import-products.ts --step=import      # Write to database
```

Set `DATABASE_URL` env var to target production (Supabase) instead of local DB.

Admin dev login: `admin@baja.kz` / `admin123` — **local dev only** (`NODE_ENV !== "production"`). In production these defaults are disabled: `ADMIN_PASSWORD` and `ADMIN_JWT_SECRET` must be set on Vercel, otherwise login fails and middleware redirects every `/admin` request to `/admin/login`.

```bash
npx tsx scripts/clean-descriptions.ts --dry   # Preview: strip Magento CSS from product descriptions
npx tsx scripts/clean-descriptions.ts         # Apply. Pass DATABASE_URL= for prod.
```

## Stack

- Next.js 16 (App Router, Turbopack) + React 19
- Prisma 7 + PostgreSQL (local dev) / Supabase (production)
- Tailwind CSS 4 + shadcn/ui components
- TypeScript 5 (strict mode)

## Architecture

```
app/(public)/          # Public pages (catalog, product, blog, model pages)
app/admin/             # Admin CMS (products, categories, models, blog)
app/api/               # API routes
components/            # UI components (catalog/, product/, admin/, blocks/, ui/)
server/queries/        # Prisma read queries (getProducts, getCategories, etc.)
server/actions/admin/  # Server actions for admin forms (createProduct, etc.)
scripts/               # Import pipeline (Google Sheets → scrape → DB)
scripts/lib/           # Import config, Google Sheets parser
prisma/schema.prisma   # Database schema
prisma/seed.ts         # Reference data seeder (brands, models, categories)
```

## Key Patterns

- **Product data source**: Google Sheets spreadsheet, imported via `scripts/import-products.ts`
- **SEO**: Russian content, geo-targeted to Kazakhstan/Almaty. JSON-LD on product pages.
- **Catalog filtering**: Multi-select via comma-separated URL params (`?category=suspension,lighting&model=toyota-tacoma,ford-bronco`). Smart filters disable options with 0 results (`getAvailableFilters`).
- **Full-text search**: Searches across name, SKU, description, brand, category, and attributes. Multi-word AND logic.
- **Cached reference data**: Models, categories, brands use `unstable_cache` (1h TTL) in `server/queries/`.
- **Pricing**: `priceType: "fixed" | "on_request"`. Currency is USD.
- **Vehicle compatibility**: Product → ProductCompatibility → Brand/Model/Generation
- **Images**: External URLs from manufacturer sites. `next.config.ts` allows all HTTPS/HTTP hosts.
- **Admin chrome split**: `app/(public)/layout.tsx` renders Header/Footer/WhatsAppButton. Root `app/layout.tsx` holds only html/body + analytics. `app/admin/layout.tsx` has its own sidebar + mobile burger — never wrap admin in public chrome.
- **Admin design tokens**: Admin uses dark theme via `bg-background | bg-card | bg-muted/40 | bg-sidebar`, `text-foreground | text-muted-foreground | text-primary`, `bg-destructive/10 border-destructive/40 text-destructive` for errors, `border-input` + `accent-primary` for form controls. Never hardcode `bg-gray-*`, `text-gray-*`, `bg-yellow-*`, etc.
- **Admin tables dual layout**: Each list page renders `md:hidden` cards + `hidden md:block` table. Client-side row `onClick` opens edit; checks `target.closest('button, a, input, select, label')` to ignore clicks on interactive children.

## Database Entities

- Brand → Model → Generation (vehicle hierarchy)
- Category → Subcategory (product taxonomy)
- ProductBrand (manufacturer: FOX, King Shocks, Baja Designs, etc.)
- Product → ProductImage, ProductAttribute, ProductCompatibility

## Gotchas

- **Prisma adapter**: Uses `@prisma/adapter-pg` (PrismaPg), not default connector. Connection string in `prisma.config.ts`.
- **Google Sheets CSV**: Spreadsheet has 10 sub-sections with different column headers. Parser detects sections by header patterns.
- **Scraping failures**: KC HiLiTES (403), some FOX (404), Bilstein block scraping. ~134/368 products have no images.
- **Image domains**: `next.config.ts` uses `hostname: "**"` wildcard — allows all external images.
- **Top-level await**: tsx scripts can't use top-level await due to CJS output format. Wrap in async main().
- **Supabase pooler**: Production DB uses session pooler URL (`postgres.{ref}@aws-...pooler.supabase.com:5432`), not direct connection (`db.{ref}.supabase.co`) which is unreachable from some networks.
- **Deploy**: Push to `main` → Vercel auto-deploys. DB data is separate — run import script with production `DATABASE_URL` to update products.
- **Prisma Decimal + Client Components**: `Product.price` is `Decimal`. When fetching products for Client Components, use `select:` (not `include:`) to omit `price` — otherwise React hydration crashes with "Only plain objects can be passed". Admin list queries do this.
- **Admin `flex-1 min-w-0`**: `app/admin/layout.tsx` main content wrapper has `flex-1 min-w-0`. Without `min-w-0`, long input values / `<select>` options / textarea content push the flex child past viewport width → horizontal scroll on mobile.
- **Admin auth config**: `lib/auth-config.ts` (Edge-safe, no Node imports) is the single source for admin credentials + JWT secret, shared by `lib/auth.ts` and `middleware.ts`. Dev fallbacks only apply outside production. JWT secret = `ADMIN_JWT_SECRET`, falling back to `REVALIDATE_SECRET` for older deploys. Password compared via SHA-256 + `crypto.timingSafeEqual` in `lib/auth.ts` (Node-only, never import it from middleware).
- **Admin server actions auth**: Relies on `middleware.ts` gating `/admin/*`. Server Actions POST to their originating page URL so middleware catches them. No per-action auth check needed.
- **Magento Page Builder CSS in scraped descriptions**: Some manufacturer sites (Rigid Industries) inject `<style data-pb-style>` inside description wrappers. `scrape-products.ts` `.clone()`s + removes those nodes before `.text()`. Cleanup for existing DB: `npx tsx scripts/clean-descriptions.ts`.
- **Script Prisma imports**: `scripts/*.ts` must `import { prisma } from "../lib/prisma"` — project uses `@prisma/adapter-pg` (PrismaPg) which `new PrismaClient()` does not configure. `new PrismaClient()` fails with "non-empty, valid PrismaClientOptions".

## Environment Variables

```
DATABASE_URL              # PostgreSQL connection string
NEXT_PUBLIC_SITE_URL      # Site URL (http://localhost:3000 for dev)
WHATSAPP_PHONE            # WhatsApp number for lead gen
NEXT_PUBLIC_GA_ID         # Google Analytics (optional)
NEXT_PUBLIC_META_PIXEL_ID # Meta Pixel (optional)
ADMIN_EMAIL               # Admin login email (optional, defaults to admin@baja.kz)
ADMIN_PASSWORD            # Admin login password — REQUIRED in production
ADMIN_JWT_SECRET          # Admin session signing key, 32+ random chars (openssl rand -base64 32) — REQUIRED in production
REVALIDATE_SECRET         # Legacy fallback for ADMIN_JWT_SECRET
```
