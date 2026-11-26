# AutoParts4x4 MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a mobile-first SEO catalog of US auto parts for pickups/SUVs with lead generation via WhatsApp and inquiry forms.

**Architecture:** Next.js 15 App Router with Server Components, Prisma ORM over PostgreSQL, shadcn/ui components. Light theme with dark header/hero. Three route groups: (public), admin, api. Lead capture through Server Actions writing to Inquiry table.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS 4, shadcn/ui, Prisma, PostgreSQL, Zod, react-hook-form, Framer Motion, Lucide React

**Design doc:** `docs/plans/2026-03-14-mvp-catalog-design.md`

---

## Phase 1: Project Foundation (Sprint 1)

### Task 1: Initialize Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `app/layout.tsx`, `app/globals.css`, `app/page.tsx`

**Step 1: Create Next.js project with TypeScript and Tailwind**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src=no --import-alias="@/*" --turbopack
```

Choose defaults. This creates the base project in the current directory.

**Step 2: Verify project runs**

```bash
npm run dev
```

Visit http://localhost:3000 — should see default Next.js page.

**Step 3: Clean up default files**

Remove default content from `app/page.tsx` — replace with simple placeholder:

```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-4xl font-bold">AutoParts4x4</h1>
    </main>
  );
}
```

Clean up `app/globals.css` — keep only Tailwind directives and add CSS custom properties for the design system.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: initialize Next.js 15 project with TypeScript and Tailwind"
```

---

### Task 2: Install dependencies and configure shadcn/ui

**Files:**
- Modify: `package.json`
- Create: `components/ui/` (via shadcn init)
- Create: `lib/utils.ts`

**Step 1: Install core dependencies**

```bash
npm install @prisma/client @supabase/supabase-js zod react-hook-form @hookform/resolvers lucide-react clsx tailwind-merge next-themes framer-motion
npm install -D prisma
```

**Step 2: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```

Choose: New York style, Zinc base color, CSS variables: yes.

**Step 3: Add essential shadcn components**

```bash
npx shadcn@latest add button card input label textarea select badge sheet dialog separator breadcrumb dropdown-menu form toast tabs
```

**Step 4: Verify build**

```bash
npm run build
```

Expected: Build succeeds with no errors.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add shadcn/ui, form libraries, and core dependencies"
```

---

### Task 3: Set up design system tokens and base layout

**Files:**
- Modify: `app/globals.css`
- Create: `lib/constants.ts`
- Create: `lib/utils.ts` (extend if exists)
- Modify: `app/layout.tsx`
- Modify: `tailwind.config.ts`

**Step 1: Define color tokens in globals.css**

Add CSS custom properties for the design system:
- Dark header: `--header-bg: 224 10% 10%` (near-black graphite)
- Light body: `--background: 0 0% 100%` (white)
- Accent amber: `--accent: 38 92% 50%` (#F59E0B)
- CTA hover states
- Badge colors for compatibility, stock status

**Step 2: Create constants**

`lib/constants.ts`:
```typescript
export const SITE_NAME = "AutoParts4x4";
export const SITE_DESCRIPTION = "Автодетали из США для пикапов и SUV";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const WHATSAPP_PHONE = process.env.WHATSAPP_PHONE || "";

export const VEHICLE_BRANDS = ["Ford", "Toyota", "Dodge", "Chevrolet", "Cadillac"] as const;

export const NAV_LINKS = [
  { label: "Каталог", href: "/catalog" },
  { label: "О нас", href: "/about" },
  { label: "Доставка", href: "/delivery" },
  { label: "Контакты", href: "/contacts" },
] as const;
```

**Step 3: Set up root layout**

`app/layout.tsx` with:
- Inter font via `next/font/google`
- ThemeProvider from next-themes (light default)
- Metadata defaults (title template, description, OG)
- Viewport config for mobile

**Step 4: Create env file template**

Create `.env.example`:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autoparts4x4
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_META_PIXEL_ID=
WHATSAPP_PHONE=
REVALIDATE_SECRET=
```

Create `.env` (gitignored) with same content filled for local dev.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: set up design tokens, constants, and root layout"
```

---

### Task 4: Build Header component

**Files:**
- Create: `components/layout/header.tsx`
- Create: `components/layout/mobile-nav.tsx`
- Create: `components/layout/whatsapp-button.tsx`
- Create: `lib/whatsapp.ts`
- Modify: `app/layout.tsx`

**Step 1: Create WhatsApp utility**

`lib/whatsapp.ts`:
```typescript
import { WHATSAPP_PHONE } from "./constants";

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_PHONE}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
```

**Step 2: Build Header**

Dark background (`bg-zinc-950`), sticky, contains:
- Logo (text-based for MVP)
- Desktop nav links
- WhatsApp CTA button (amber accent)
- Mobile hamburger → Sheet with nav

**Step 3: Build mobile nav**

Sheet component from shadcn with nav links, WhatsApp button, model quick links.

**Step 4: Create WhatsApp floating button**

Sticky bottom-right on mobile, green WhatsApp icon, links to `getWhatsAppUrl()`.

**Step 5: Add Header and WhatsApp button to layout**

Modify `app/layout.tsx` to include `<Header />` and `<WhatsAppButton />`.

**Step 6: Verify visually**

```bash
npm run dev
```

Check header renders on desktop and mobile viewports. Dark header, amber CTA, mobile menu works.

**Step 7: Commit**

```bash
git add -A
git commit -m "feat: add Header with navigation, mobile menu, and WhatsApp CTA"
```

---

### Task 5: Build Footer component

**Files:**
- Create: `components/layout/footer.tsx`
- Modify: `app/layout.tsx`

**Step 1: Build Footer**

Dark background matching header. Sections:
- Company info + description
- Quick links (models)
- Categories
- Contact info + WhatsApp
- Copyright

**Step 2: Add to layout**

**Step 3: Verify and commit**

```bash
git add -A
git commit -m "feat: add Footer with links, contacts, and company info"
```

---

## Phase 2: Database & Seed Data (Sprint 2)

### Task 6: Set up Prisma schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `lib/prisma.ts`

**Step 1: Initialize Prisma**

```bash
npx prisma init --datasource-provider postgresql
```

**Step 2: Write schema.prisma**

Copy the full Prisma schema from the design doc (blueprint section 12) with all 13 models: Brand, Model, Generation, Category, Subcategory, ProductBrand, Product, ProductImage, ProductCompatibility, ProductAttribute, Inquiry, BlogPost, SeoLandingPage.

Add `@@map` decorators for snake_case table names:
```prisma
model Brand {
  // ... fields
  @@map("brands")
}
```

Add indexes:
```prisma
@@index([brandId]) // on Model
@@index([categoryId]) // on Product
@@index([productId]) // on ProductCompatibility
@@index([status, createdAt]) // on Inquiry
```

**Step 3: Create Prisma client singleton**

`lib/prisma.ts`:
```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Step 4: Create and apply migration**

```bash
npx prisma migrate dev --name init
```

Expected: Migration created, database tables created.

**Step 5: Verify with Prisma Studio**

```bash
npx prisma studio
```

Check all tables exist.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add Prisma schema with all 13 models and initial migration"
```

---

### Task 7: Create seed data

**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json` (add prisma seed script)

**Step 1: Add ts-node for seeding**

```bash
npm install -D ts-node @types/node
```

Add to `package.json`:
```json
"prisma": {
  "seed": "npx ts-node --compiler-options '{\"module\":\"commonjs\"}' prisma/seed.ts"
}
```

**Step 2: Write seed.ts**

Seed data must include:

**Brands (5):**
- Ford, Toyota, Dodge, Chevrolet, Cadillac

**Models (7) with generations:**
- Ford Raptor (Gen 1: 2010-2014, Gen 2: 2017-2020, Gen 3: 2021+)
- Ford Bronco (Gen 6: 2021+)
- Toyota Tacoma (Gen 3: 2016-2023, Gen 4: 2024+)
- Toyota 4Runner (Gen 5: 2010-2024, Gen 6: 2025+)
- Dodge Ram 1500 (Gen 5: 2019+)
- Chevrolet Silverado 1500 (Gen 4: 2019+)
- Cadillac Escalade (Gen 5: 2021+)

**Categories (3) with subcategories (13):**
- Suspension: Lift Kits, Shocks, Control Arms, Coilovers
- Lighting: Headlights, Taillights, Light Bars, Fog Lights
- Accessories: Floor Mats, Roof Racks, Side Steps, Bed Accessories, Interior Accessories

**Product Brands (6):**
- FOX, King Shocks, Baja Designs, Rigid Industries, Rough Country, Method Race Wheels

**Sample Products (15-20):**
Create realistic products with:
- Names, SKUs, descriptions
- Prices (some fixed, some "on_request")
- Compatibility entries linking to models/generations
- Product images (placeholder URLs)
- Attributes (weight, dimensions, material, etc.)

**Step 3: Run seed**

```bash
npx prisma db seed
```

Expected: All data inserted without errors.

**Step 4: Verify in Prisma Studio**

Check products, compatibilities, categories are populated.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add comprehensive seed data with brands, models, categories, and products"
```

---

### Task 8: Create data access layer (queries)

**Files:**
- Create: `server/queries/brands.ts`
- Create: `server/queries/models.ts`
- Create: `server/queries/categories.ts`
- Create: `server/queries/products.ts`
- Create: `server/queries/blog.ts`

**Step 1: Write brand queries**

```typescript
import { prisma } from "@/lib/prisma";

export async function getBrands() {
  return prisma.brand.findMany({
    where: { isPublished: true },
    include: { models: { where: { isPublished: true } } },
    orderBy: { name: "asc" },
  });
}

export async function getBrandBySlug(slug: string) {
  return prisma.brand.findUnique({
    where: { slug },
    include: { models: { where: { isPublished: true } } },
  });
}
```

**Step 2: Write model queries**

Key queries:
- `getModels()` — all published models with brand
- `getModelBySlug(slug)` — single model with generations, categories that have products
- `getModelWithProducts(slug, categorySlug?)` — model + filtered products

**Step 3: Write category queries**

- `getCategories()` — all with subcategories
- `getCategoryBySlug(slug)` — with subcategories and product count
- `getCategoryForModel(modelSlug, categorySlug)` — products for model×category combo

**Step 4: Write product queries**

- `getProducts(filters)` — paginated, filterable by model/category/brand
- `getProductBySlug(slug)` — full product with images, compatibility, attributes
- `getFeaturedProducts()` — featured products for home page
- `getRelatedProducts(productId, categoryId)` — related products for product page

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add data access layer with queries for brands, models, categories, products"
```

---

### Task 9: Create Zod validation schemas

**Files:**
- Create: `lib/validations/inquiry.ts`
- Create: `lib/validations/product.ts`

**Step 1: Write inquiry validation**

```typescript
import { z } from "zod";

export const quickInquirySchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  message: z.string().optional(),
});

export const vehicleRequestSchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  brandId: z.string().optional(),
  modelId: z.string().optional(),
  year: z.coerce.number().min(1990).max(2027).optional(),
  categoryId: z.string().optional(),
  comment: z.string().optional(),
});

export const productInquirySchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  message: z.string().optional(),
  productId: z.string(),
  pageUrl: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
});

export type QuickInquiry = z.infer<typeof quickInquirySchema>;
export type VehicleRequest = z.infer<typeof vehicleRequestSchema>;
export type ProductInquiry = z.infer<typeof productInquirySchema>;
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add Zod validation schemas for inquiry forms"
```

---

### Task 10: Create Server Actions for inquiries

**Files:**
- Create: `server/actions/inquiry.ts`

**Step 1: Write inquiry server actions**

```typescript
"use server";

import { prisma } from "@/lib/prisma";
import { quickInquirySchema, vehicleRequestSchema, productInquirySchema } from "@/lib/validations/inquiry";

export async function submitQuickInquiry(formData: FormData) {
  const parsed = quickInquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await prisma.inquiry.create({
    data: {
      type: "quick",
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
      status: "new",
    },
  });

  return { success: true };
}

// Similar for submitVehicleRequest and submitProductInquiry
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add Server Actions for inquiry form submissions"
```

---

## Phase 3: Public Pages (Sprint 3)

### Task 11: Build Home page

**Files:**
- Modify: `app/(public)/page.tsx`
- Create: `components/blocks/hero-section.tsx`
- Create: `components/blocks/model-selector.tsx`
- Create: `components/blocks/category-grid.tsx`
- Create: `components/blocks/featured-products.tsx`
- Create: `components/blocks/why-us.tsx`
- Create: `components/blocks/how-to-order.tsx`
- Create: `components/blocks/brand-carousel.tsx`
- Create: `components/blocks/faq-section.tsx`
- Create: `components/blocks/seo-text-block.tsx`

**Step 1: Build HeroSection**

Dark background with:
- H1: "Автодетали из США для пикапов и SUV"
- Subtitle: "Подвеска, свет и аксессуары для Ford, Toyota, Ram, Silverado, Escalade"
- Two CTAs: "Перейти в каталог" (amber), "Написать в WhatsApp" (outline)
- Background image or gradient

**Step 2: Build ModelSelector**

Grid of model cards (7 models). Each card:
- Model image (placeholder for MVP)
- Model name
- Link to `/[modelSlug]`

**Step 3: Build CategoryGrid**

3 category cards with icons (Lucide), name, description, link to category listing.

**Step 4: Build FeaturedProducts**

Server component fetching `getFeaturedProducts()`. Grid of ProductCard components.

**Step 5: Build ProductCard (shared component)**

Create `components/product/product-card.tsx`:
- Product image
- Name
- Compatibility badge
- Price or "По запросу"
- CTA button

**Step 6: Build remaining blocks**

WhyUs (4 value props with icons), HowToOrder (3 steps), BrandCarousel (product brand logos), FaqSection (accordion), SeoTextBlock.

**Step 7: Assemble Home page**

Wire all blocks in `app/(public)/page.tsx` with `generateMetadata()`.

**Step 8: Verify and commit**

```bash
npm run dev
```

Check home page renders all sections. Mobile responsive.

```bash
git add -A
git commit -m "feat: build Home page with hero, model selector, categories, and featured products"
```

---

### Task 12: Build Catalog page

**Files:**
- Create: `app/(public)/catalog/page.tsx`
- Create: `components/catalog/product-grid.tsx`
- Create: `components/catalog/filter-sidebar.tsx`
- Create: `components/catalog/active-filters.tsx`

**Step 1: Build filter sidebar**

Filters by:
- Brand/Model (checkbox list)
- Category (checkbox list)
- Product brand (checkbox list)
- Price range (later)

Mobile: Sheet overlay. Desktop: left sidebar.

**Step 2: Build product grid**

Responsive grid (1 col mobile, 2 col tablet, 3-4 col desktop) of ProductCard components.

Uses URL search params for filtering: `?model=ford-raptor&category=suspension`

**Step 3: Build catalog page**

Server component. Reads search params, fetches `getProducts(filters)`, renders filter sidebar + product grid.

**Step 4: Add generateMetadata**

Dynamic metadata based on active filters.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: build Catalog page with filters and product grid"
```

---

### Task 13: Build Model pages

**Files:**
- Create: `app/(public)/[modelSlug]/page.tsx`
- Create: `app/(public)/[modelSlug]/[categorySlug]/page.tsx`
- Create: `app/(public)/[modelSlug]/layout.tsx`
- Create: `components/blocks/model-hero.tsx`

**Step 1: Build model page**

`/[modelSlug]/page.tsx`:
- ModelHero with model name, image, year range, short description
- Category grid for this model (only categories with products)
- Featured products for this model
- FAQ section
- SEO text block

Data: `getModelBySlug(params.modelSlug)`

**Step 2: Build model+category page**

`/[modelSlug]/[categorySlug]/page.tsx`:
- H1: "{Category} для {Model}"
- Subcategory navigation
- Product listing filtered by model + category
- CTA block with WhatsApp

Data: `getCategoryForModel(modelSlug, categorySlug)`

**Step 3: Add generateStaticParams for SSG**

```typescript
export async function generateStaticParams() {
  const models = await prisma.model.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });
  return models.map((m) => ({ modelSlug: m.slug }));
}
```

Similarly for model+category combos.

**Step 4: Add generateMetadata**

SEO-optimized titles: "Подвеска для Ford Raptor — купить в AutoParts4x4"

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: build Model and Model+Category pages with SSG"
```

---

### Task 14: Build Product page

**Files:**
- Create: `app/(public)/product/[slug]/page.tsx`
- Create: `components/product/product-gallery.tsx`
- Create: `components/product/product-info.tsx`
- Create: `components/product/compatibility-table.tsx`
- Create: `components/product/product-attributes.tsx`
- Create: `components/product/related-products.tsx`
- Create: `components/product/product-inquiry-form.tsx`

**Step 1: Build product gallery**

Client component with:
- Main image
- Thumbnail strip
- Click to switch main image
- Proper aspect ratio and object-fit

**Step 2: Build product info**

- Product name (H1)
- Product brand
- Price or "Цена по запросу" badge
- Status badge: "Под заказ" / "В наличии"
- Short description
- Two CTAs: "Написать в WhatsApp" (with pre-filled message), "Оставить заявку" (opens form)

**Step 3: Build compatibility table**

Table/list showing which vehicles this product fits:
- Brand + Model + Generation
- Year range
- Notes

**Step 4: Build product attributes**

Specs table from ProductAttribute entries. Key-value pairs.

**Step 5: Build product inquiry form**

Dialog/sheet with form fields. Uses `productInquirySchema` validation. Submits via `submitProductInquiry` server action. Hidden fields: productId, pageUrl, UTM params.

**Step 6: Build related products**

Grid of 4 related products from same category.

**Step 7: Assemble product page**

Two-column layout on desktop (gallery left, info right). Below: tabs for description, specs, compatibility, shipping. Then related products.

ISR with `revalidate = 3600`.

**Step 8: Add JSON-LD**

Product schema:
```typescript
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  description: product.shortDescription,
  image: product.images[0]?.url,
  brand: { "@type": "Brand", name: product.productBrand?.name },
  offers: {
    "@type": "Offer",
    price: product.price,
    priceCurrency: product.currency,
    availability: "https://schema.org/PreOrder",
  },
};
```

**Step 9: Commit**

```bash
git add -A
git commit -m "feat: build Product page with gallery, compatibility, inquiry form, and JSON-LD"
```

---

## Phase 4: Lead Capture & SEO (Sprint 4)

### Task 15: Build inquiry forms

**Files:**
- Create: `components/forms/quick-inquiry-form.tsx`
- Create: `components/forms/vehicle-request-form.tsx`
- Create: `components/forms/inquiry-success.tsx`

**Step 1: Build quick inquiry form**

Client component using react-hook-form + zodResolver:
- Name input
- Phone/WhatsApp input
- Message textarea (optional)
- Submit button
- Success state with "Перейти в WhatsApp" button

**Step 2: Build vehicle request form**

Cascading selects:
- Brand → filters Model options
- Model → filters Year options
- Category select
- Comment textarea

Load options from API or pass as props from server component.

**Step 3: Build success state**

After successful submission:
- Checkmark animation
- "Спасибо! Мы свяжемся с вами в ближайшее время"
- "Написать в WhatsApp" button with pre-filled context

**Step 4: Place forms on pages**

- Quick inquiry: Home page (below featured), Contact page
- Vehicle request: Home page (model selector section), standalone modal accessible from header
- Product inquiry: Product page (already done in Task 14)

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add inquiry forms with validation and success states"
```

---

### Task 16: Build SEO infrastructure

**Files:**
- Create: `lib/seo.ts`
- Create: `lib/metadata.ts`
- Create: `app/sitemap.ts`
- Create: `app/robots.ts`
- Create: `components/seo/json-ld.tsx`
- Create: `components/seo/breadcrumbs.tsx`

**Step 1: Create metadata helpers**

`lib/metadata.ts`:
```typescript
import { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./constants";

export function createMetadata({
  title,
  description,
  path,
  ogImage,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      images: ogImage ? [{ url: ogImage }] : undefined,
      type: "website",
    },
  };
}
```

**Step 2: Create JSON-LD component**

Generic component for injecting structured data:
```tsx
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
```

Helpers for: Product, FAQ, BreadcrumbList, Organization schemas.

**Step 3: Build Breadcrumbs component**

Breadcrumb navigation using shadcn breadcrumb. Auto-generates from route segments. Also outputs BreadcrumbList JSON-LD.

**Step 4: Create dynamic sitemap**

`app/sitemap.ts`:
```typescript
import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await prisma.model.findMany({ where: { isPublished: true } });
  const categories = await prisma.category.findMany({ where: { isPublished: true } });
  const products = await prisma.product.findMany({ where: { isPublished: true } });

  const staticPages = [
    "", "/catalog", "/about", "/contacts", "/delivery",
    "/payment", "/warranty", "/faq", "/blog",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  // Model pages, model+category combos, product pages...
  return [...staticPages, ...modelPages, ...comboPages, ...productPages];
}
```

**Step 5: Create robots.ts**

```typescript
import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

**Step 6: Add breadcrumbs and JSON-LD to all public pages**

Go through each page and add appropriate breadcrumbs and structured data.

**Step 7: Commit**

```bash
git add -A
git commit -m "feat: add SEO infrastructure — sitemap, robots, JSON-LD, breadcrumbs, metadata helpers"
```

---

## Phase 5: Blog & Service Pages (Sprint 5)

### Task 17: Build service pages

**Files:**
- Create: `app/(public)/about/page.tsx`
- Create: `app/(public)/contacts/page.tsx`
- Create: `app/(public)/delivery/page.tsx`
- Create: `app/(public)/payment/page.tsx`
- Create: `app/(public)/warranty/page.tsx`
- Create: `app/(public)/faq/page.tsx`
- Create: `app/(public)/privacy-policy/page.tsx`
- Create: `app/(public)/terms/page.tsx`

**Step 1: Build About page**

Company info, mission, team placeholder, why choose us. SEO metadata.

**Step 2: Build Delivery page**

Delivery process, timeframes, pricing info. FAQ about delivery.

**Step 3: Build Payment page**

Payment methods, process description.

**Step 4: Build Warranty page**

Warranty conditions, return policy.

**Step 5: Build Contacts page**

Contact info, quick inquiry form, WhatsApp CTA, map placeholder.

**Step 6: Build FAQ page**

Comprehensive FAQ with accordion. JSON-LD FAQ schema.

**Step 7: Build Privacy Policy and Terms**

Standard legal pages with static content.

**Step 8: Commit**

```bash
git add -A
git commit -m "feat: add service pages — about, delivery, payment, warranty, contacts, FAQ, legal"
```

---

### Task 18: Build Blog

**Files:**
- Create: `app/(public)/blog/page.tsx`
- Create: `app/(public)/blog/[slug]/page.tsx`
- Create: `components/blog/blog-card.tsx`
- Create: `components/blog/blog-content.tsx`
- Create: `server/queries/blog.ts`

**Step 1: Build blog listing page**

Grid of blog cards. Each card: cover image, title, excerpt, date, read more link.

Data: `getBlogPosts()` query.

**Step 2: Build blog post page**

- Cover image
- Title (H1)
- Author + date
- Content rendered from markdown (contentMd field)
- Related posts
- CTA block

Install `react-markdown` + `remark-gfm` for markdown rendering.

**Step 3: Add generateStaticParams and metadata**

**Step 4: Add seed blog posts**

Add 3-5 sample blog posts to seed.ts covering key topics from content plan.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Blog with listing, post pages, and markdown rendering"
```

---

## Phase 6: Admin Panel (Sprint 2 continued)

### Task 19: Build Admin layout and auth

**Files:**
- Create: `app/admin/layout.tsx`
- Create: `app/admin/page.tsx`
- Create: `app/admin/login/page.tsx`
- Create: `middleware.ts`
- Create: `lib/auth.ts`

**Step 1: Create simple admin auth**

For MVP, use basic auth via environment variables (ADMIN_EMAIL + ADMIN_PASSWORD). Store session in HTTP-only cookie.

`lib/auth.ts`:
- `verifyCredentials(email, password)` — checks against env vars
- `createSession()` / `validateSession()` — JWT or simple signed cookie

**Step 2: Create middleware**

Protect `/admin/*` routes (except `/admin/login`). Redirect to login if no valid session.

**Step 3: Build admin layout**

Sidebar navigation:
- Dashboard
- Products
- Categories
- Models
- Blog
- Inquiries

Dark sidebar, light content area.

**Step 4: Build admin dashboard**

Simple stats: total products, categories, recent inquiries count.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add admin layout with basic auth and dashboard"
```

---

### Task 20: Build Admin CRUD for Products

**Files:**
- Create: `app/admin/products/page.tsx`
- Create: `app/admin/products/new/page.tsx`
- Create: `app/admin/products/[id]/edit/page.tsx`
- Create: `server/actions/admin/products.ts`
- Create: `components/admin/product-form.tsx`

**Step 1: Build product list page**

Table with: name, SKU, category, brand, status, published, actions (edit/delete). Pagination. Search by name.

**Step 2: Build product form**

Fields matching Product model. Sections:
- Basic info (name, slug auto-generated, SKU, brand, category, subcategory)
- Pricing (type, price, currency)
- Content (short description, full description)
- Compatibility (add/remove vehicle fitments)
- Images (URL input for MVP, file upload later with Supabase Storage)
- SEO (title, description, OG image)
- Settings (published, featured, new, status)

**Step 3: Write server actions**

`createProduct`, `updateProduct`, `deleteProduct`, `togglePublished`.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add admin CRUD for Products with form and server actions"
```

---

### Task 21: Build Admin CRUD for Categories, Models, Blog

**Files:**
- Create: `app/admin/categories/` (page, new, [id]/edit)
- Create: `app/admin/models/` (page, new, [id]/edit)
- Create: `app/admin/blog/` (page, new, [id]/edit)
- Create: `app/admin/inquiries/page.tsx`
- Create server actions for each entity

**Step 1: Categories CRUD**

List + form for categories and subcategories. Similar pattern to products but simpler.

**Step 2: Models CRUD**

List + form for brands, models, generations. Cascading relationships.

**Step 3: Blog CRUD**

List + form for blog posts. Markdown editor textarea. Preview toggle.

**Step 4: Inquiries list**

Read-only list of inquiries with status filter (new, in_progress, closed). Status update dropdown.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add admin CRUD for categories, models, blog, and inquiry management"
```

---

## Phase 7: Analytics & Polish (Sprint 5-6)

### Task 22: Add analytics

**Files:**
- Create: `components/analytics/google-analytics.tsx`
- Create: `components/analytics/meta-pixel.tsx`
- Create: `lib/analytics.ts`
- Modify: `app/layout.tsx`

**Step 1: Create GA4 component**

Conditionally load Google Analytics script via `next/script` when `NEXT_PUBLIC_GA_ID` is set.

**Step 2: Create Meta Pixel component**

Same pattern for Meta Pixel.

**Step 3: Create analytics event helpers**

`lib/analytics.ts`:
```typescript
export function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", name, params);
  }
}
```

Events: click_whatsapp, submit_inquiry, view_product, use_filter, etc.

**Step 4: Add tracking calls to components**

WhatsApp buttons, form submissions, product views, filter usage.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Google Analytics 4, Meta Pixel, and event tracking"
```

---

### Task 23: Performance and polish pass

**Files:**
- Modify: various components
- Create: `app/not-found.tsx`
- Create: `app/error.tsx`
- Create: `app/loading.tsx`

**Step 1: Add loading states**

Skeleton components for product grid, product page, model page. Use `loading.tsx` files.

**Step 2: Add error boundaries**

`error.tsx` and `not-found.tsx` with branded UI and navigation back.

**Step 3: Image optimization**

Ensure all images use `next/image` with proper `width`, `height`, `sizes`, `priority` (above-fold), and `loading="lazy"` (below-fold).

**Step 4: Audit client components**

Ensure `"use client"` is only on components that truly need it (forms, gallery, mobile nav). Everything else should be Server Components.

**Step 5: Font optimization**

Verify Inter is loaded via `next/font/google` with `display: "swap"` and proper subsets.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add loading states, error boundaries, and performance optimizations"
```

---

### Task 24: Final verification and build

**Step 1: Run production build**

```bash
npm run build
```

Fix any build errors or warnings.

**Step 2: Test all pages**

Manually verify:
- Home page loads with all sections
- Catalog page with filters works
- Each model page renders (ford-raptor, toyota-tacoma, etc.)
- Model + category combos work
- Product page renders with all sections
- Inquiry forms submit successfully
- WhatsApp links open correctly
- Blog listing and posts render
- Service pages render
- Admin login and CRUD work
- Mobile responsive on all pages
- Breadcrumbs show correctly
- Sitemap.xml generates correctly

**Step 3: Run lighthouse**

```bash
npx lighthouse http://localhost:3000 --output html --output-path ./lighthouse-report.html
```

Check: Performance > 90, SEO > 95, Accessibility > 90.

**Step 4: Final commit**

```bash
git add -A
git commit -m "chore: production build verification and final polish"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1. Foundation | 1-5 | Next.js setup, shadcn, design tokens, header, footer |
| 2. Database | 6-10 | Prisma schema, seed data, queries, validations, server actions |
| 3. Public Pages | 11-14 | Home, catalog, model pages, product page |
| 4. SEO & Leads | 15-16 | Inquiry forms, sitemap, robots, JSON-LD, breadcrumbs |
| 5. Blog & Service | 17-18 | Service pages, blog |
| 6. Admin | 19-21 | Auth, product CRUD, categories/models/blog/inquiries CRUD |
| 7. Polish | 22-24 | Analytics, performance, error handling, final verification |

**Total: 24 tasks across 7 phases.**
