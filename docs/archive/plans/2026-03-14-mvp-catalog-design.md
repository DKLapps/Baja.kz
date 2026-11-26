# AutoParts4x4 — MVP Catalog Design

## Overview

Mobile-first SEO-каталог автодеталей из США для пикапов и SUV. MVP — не интернет-магазин, а каталог с лидогенерацией через WhatsApp и формы заявок.

## Decisions

| Question | Decision |
|----------|----------|
| Язык контента | Русский основной, английские термины/бренды |
| База данных | Локальный PostgreSQL для dev, Supabase позже |
| Визуальный стиль | Светлая тема + тёмный header/hero |
| WhatsApp | Placeholder через `WHATSAPP_PHONE` env |
| Подход к реализации | Полный стек сразу (A) |

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **ORM:** Prisma + PostgreSQL
- **Animations:** Framer Motion (точечно)
- **Forms:** Zod + react-hook-form
- **Hosting:** Vercel

## Architecture

### Route Groups

- `(public)` — публичные страницы
- `admin` — встроенная админка
- `api` — API endpoints

### Routing

| Route | Description |
|-------|-------------|
| `/` | Главная |
| `/catalog` | Общий каталог |
| `/[modelSlug]` | Страница модели (ford-raptor, toyota-tacoma...) |
| `/[modelSlug]/[categorySlug]` | Модель + категория |
| `/[modelSlug]/[categorySlug]/[subcategorySlug]` | Модель + категория + подкатегория |
| `/product/[slug]` | Карточка товара |
| `/blog` | Блог |
| `/blog/[slug]` | Статья блога |
| `/about, /contacts, /delivery, /payment, /warranty, /faq` | Сервисные |
| `/privacy-policy, /terms` | Юридические |

### File Structure

```
app/
├── (public)/          # Public pages
│   ├── page.tsx       # Home
│   ├── catalog/
│   ├── [modelSlug]/
│   ├── product/
│   ├── blog/
│   └── ...service pages
├── admin/             # Admin panel
├── api/               # API routes
├── layout.tsx
├── sitemap.ts
└── robots.ts
components/
├── layout/            # Header, Footer, Navigation
├── shared/            # Reusable components
├── product/           # Product-specific
├── catalog/           # Catalog-specific
├── forms/             # Inquiry forms
├── seo/               # JSON-LD, Breadcrumbs
├── blocks/            # Page sections (Hero, FAQ, etc.)
└── ui/                # shadcn/ui primitives
lib/
├── db.ts, prisma.ts   # Database
├── seo.ts, metadata.ts # SEO utilities
├── whatsapp.ts        # WhatsApp URL builder
├── utils.ts, constants.ts
└── validations/       # Zod schemas
server/
├── actions/           # Server Actions
├── queries/           # Data fetching
└── mappers/           # Data transformers
prisma/
├── schema.prisma
└── seed.ts
```

## Visual Design

- **Theme:** Light body + dark header/hero sections
- **Palette:** Graphite/black header, white/off-white content, gray scale UI
- **Accent:** Amber/orange (#F59E0B) for CTA, badges, hover states
- **Font:** Inter (via next/font)
- **Cards:** Dense layout, product photos, compatibility badges, price/on-request
- **Mobile:** Sticky header, sticky WhatsApp CTA bottom bar

## Data Model

13 Prisma models as defined in blueprint section 12:

- **Brand** → **Model** → **Generation** (vehicle hierarchy)
- **Category** → **Subcategory** (product taxonomy)
- **ProductBrand** (FOX, Rigid, Baja Designs, etc.)
- **Product** (with images, compatibility, attributes)
- **ProductCompatibility** (core: links product ↔ vehicle)
- **Inquiry** (lead capture with UTM tracking)
- **BlogPost** (SEO content)

## Lead Generation

### Forms
1. **Quick inquiry** — name, phone/WhatsApp, message
2. **Vehicle match** — name, phone/WhatsApp, brand, model, year, category, comment
3. **Product inquiry** — name, phone/WhatsApp, message + hidden productId, pageUrl, UTM

### Flow
Form submit → Server Action → validate with Zod → save to `Inquiry` table → success state with WhatsApp redirect option.

### WhatsApp
Pre-filled messages via `https://wa.me/{WHATSAPP_PHONE}?text=...` with context from current page (product name, category, model).

## SEO

- `generateMetadata()` on every page
- Dynamic `sitemap.ts` and `robots.ts`
- JSON-LD schemas: Product, FAQ, BreadcrumbList, Organization
- Canonical URLs, OG tags
- Programmatic SEO: model × category combinations (21 pages)
- Internal linking: home → models → categories → products → related

## Rendering Strategy

| Type | Pages |
|------|-------|
| Static (SSG) | Home, model pages, category pages, service pages |
| ISR | Product pages, combined listing pages |
| Dynamic | Admin, API endpoints, search |

## Seed Data

- 5 brands (Ford, Toyota, Dodge, Chevrolet, Cadillac)
- 7 models with generations
- 3 categories, 13 subcategories
- Sample products with compatibility data

## Target Models

Ford Raptor, Ford Bronco, Toyota Tacoma, Toyota 4Runner, Dodge Ram, Chevrolet Silverado, Cadillac Escalade

## Target Categories

Suspension (Lift Kits, Shocks, Control Arms, Coilovers), Lighting (Headlights, Taillights, Light Bars, Fog Lights), Accessories (Floor Mats, Roof Racks, Side Steps, Bed Accessories, Interior Accessories)
