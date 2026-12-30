# AutoParts4x4

Auto parts catalog for US pickups/SUVs targeting Kazakhstan market. Russian-language content (Kazakh and English versions under /kk, /en), lead generation via WhatsApp.

## Commands

```bash
npm run dev          # Next.js dev server with Turbopack (port 3000)
npm run build        # prisma generate + next build
npm run lint         # ESLint (flat config, eslint-config-next 16)
npm test             # node:test through tsx: lib/ and server/ *.test.ts; needs a local DATABASE_URL (writes rows)
npx prisma migrate dev # Local database only: apply prisma/migrations (see Changing the database schema)
npx prisma studio    # Database GUI (port 5555)
```

Every pull request and every push to `main` or `claude/**` runs `.github/workflows/ci.yml`: migrations on an empty database, type check, lint, tests, build. It uses no secrets; merge only when it is green.

### Products and photos

Products are edited in the admin — the database is the source of truth. The original Google Sheet is retired (no longer maintained); `scripts/import-products.ts` is legacy, and its `--step=import` (deletes and recreates every product, wiping admin edits) refuses to run without `--force`, meant only for a throwaway local DB.

```bash
npx tsx scripts/fix-product-images.ts                 # Dry run: audit photos → data/image-report.md
npx tsx scripts/fix-product-images.ts --apply         # Replace with manufacturer gallery, drop junk/dupes/low-res/non-white
npx tsx scripts/whiten-product-photos.ts --apply      # Grey studio backdrops → white copies (public/images/products/<brand>/w-<hash>.webp)
```

Manufacturer page URLs for `fix-product-images.ts` come from `scripts/data/product-sources.json` (slug → URL, the sheet's last snapshot); products added in the admin since have none, so they are only cleaned. Galleries of sites that block scripts (Baja Designs, Bilstein) are pre-extracted in `scripts/data/image-sources.json` (slug → URLs) and used first. KC HiLiTES blocks even image downloads (Cloudflare 403), so its official photos (KC's dealer feed on `aw1.imgix.net`, via toysfortrucks.com pages) are stored in `public/images/products/kc/` and listed in the same file as site-relative paths — `probeImage` reads those from `public/`.

Galleries are **white-background only**. `imageBackground()` (`scripts/lib/product-images.ts`) classifies each photo as white / studio (plain light-grey backdrop) / scene (lifestyle, installed, beam pattern, infographic, close-up); `judgeImage` drops everything not on white, unless the product has nothing on white at all (then the report lists it under "No photo on white" — add a white shot to `image-sources.json`). Run `whiten-product-photos.ts --apply` before `fix-product-images.ts`: it repaints grey studio backdrops white and swaps the copies into `image-sources.json` (method `whitened`). Files named `w-<12 hex>.webp` are trusted as white — white products (RotopaX water packs) keep their light studio backdrop there, because on pure white they vanish.

```bash
npx tsx scripts/sync-blog-posts.ts --apply    # Load content/blog/*.md into BlogPost (skips existing slugs; --update overwrites)
```

Blog posts with a future `publishedAt` stay hidden until that date (`visiblePostsWhere()` in `server/queries/blog.ts`).

Set `DATABASE_URL` env var to target production (Supabase) instead of local DB.

Admin dev login: `admin@baja.kz` / `admin123` — **local dev only** (`NODE_ENV !== "production"`). In production these defaults are disabled: `ADMIN_PASSWORD` and `ADMIN_JWT_SECRET` must be set on Vercel, otherwise login fails and middleware redirects every `/admin` request to `/admin/login`.

```bash
npx tsx scripts/clean-descriptions.ts --dry   # Preview: strip Magento CSS from product descriptions
npx tsx scripts/clean-descriptions.ts         # Apply. Pass DATABASE_URL= for prod.
npx tsx scripts/fix-product-content.ts --apply # Fix old shippingNotes, clear auto "| AutoParts4x4" SEO titles
```

```bash
npx tsx scripts/apply-descriptions-ru.ts --apply # Reviewed RU descriptions (scripts/data/descriptions-ru.json); fields already in Russian are kept
npx tsx scripts/apply-product-content.ts --apply  # Product-specific descriptions, part numbers, specs (scripts/data/product-content.json); writes a field only while it still equals the entry's `before` snapshot
npx tsx scripts/merge-duplicate-products.ts --apply # Merge products the sheet listed several times (scripts/data/merged-products.json): copies unpublished, URLs 308 → kept product (next.config.ts)
```

**Production data**: Supabase (TCP 5432) is not reachable from Claude cloud sessions. Run the data scripts from GitHub Actions → **Production data** (`.github/workflows/production-data.yml`, repo secret `DATABASE_URL`): pick a task (`content`, `blog`, `descriptions`, `images`, `images-reviewed`, `duplicates`, `translations`, `all`), leave *apply* unticked for a dry run. The image report lands in the job summary and as an artifact. Some manufacturer sites (Rigid) block GitHub runner IPs, so `images` can call working photos "broken" — check its report; `images-reviewed` instead writes `scripts/data/image-report-prod.json` (a report computed elsewhere: seed a local DB with the CI report's `before` lists, run the dry run, trim to changed products) via `--apply-report --report=…`, skipping products changed since. Dispatch one run at a time — a second queued run cancels the pending one.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19
- Prisma 7 + PostgreSQL (local dev) / Supabase (production)
- Tailwind CSS 4 + shadcn/ui components
- TypeScript 5 (strict mode)

## Architecture

```
app/[lang]/            # Public pages (catalog, product, blog, model pages) per language; root layout with <html lang>
app/admin/             # Admin CMS (products, categories, models, blog)
app/api/               # API routes
components/            # UI components (catalog/, product/, admin/, blocks/, ui/)
server/queries/        # Prisma read queries (getProducts, getCategories, etc.)
server/actions/admin/  # Server actions for admin forms (createProduct, etc.)
scripts/               # Data maintenance (photos, descriptions, blog); legacy sheet import
scripts/lib/           # Product photo extractor; legacy import config, Google Sheets parser
prisma/schema.prisma   # Database schema
prisma/seed.ts         # Reference data seeder (brands, models, categories)
```

## Key Patterns

- **Product data source**: the admin (database). The Google Sheet it was first imported from is retired — never re-import from it.
- **Unique product text**: every product needs its own description. Groups of different products sharing one text (74 King Shocks kits had the same two sentences) were reported by Google as "crawled/discovered — not indexed"; write the first paragraph about the exact product (vehicle, years, position, size, variant).
- **SEO**: Russian content, geo-targeted to Kazakhstan/Almaty. Canonical host is `https://www.baja.kz` (`NEXT_PUBLIC_SITE_URL`). Every public page sets `alternates.canonical`. Titles go through the root template `%s | Baja` — never append the brand yourself (`cleanTitle()` in `lib/metadata.ts`). Product title/description/H1 come from `lib/product-text.ts`: generic names like "2.5 Front Coilover" get the vehicle from the "Автомобиль" attribute (vehicle and years, e.g. "Toyota Hilux 2016+" — also vehicles without a model page; set it in the admin for new suspension parts) or the single compatible model; identical headings made Google drop pages as duplicates. Products with the same brand, heading and description canonicalize to the shortest slug and stay out of the sitemap — `getDuplicateProductCanonicals()` in `server/queries/products.ts`. JSON-LD: Product (only with a price), BreadcrumbList, Organization/WebSite on home — always via `<JsonLd>` (escapes `<`).
- **Catalog indexing**: `/catalog` and single-category `?category=x` are indexable; `?model=x` → canonical `/{model}`, `?brand=x` → `/brand/x`; search and multi-select are `noindex,follow`. "Показать ещё" is a real `<a href="?page=N">` so every product is reachable by crawlers.
- **Landing copy**: model/brand/category SEO texts + FAQ live in code — `lib/model-content.ts`, `lib/brand-content.ts` (`BRAND_COPY`), `lib/category-content.ts` — rendered by `components/blocks/landing-content.tsx` (with FAQPage JSON-LD). Write facts only: no prices, stock, installation or dealer claims. A model with copy is indexable even without products.
- **Sitemap**: `app/sitemap.ts` must only list URLs that return 200 — routes are `/{model}`, `/{model}/{category}` (only pairs with products), `/product/{slug}`, `/brand/{slug}`. Old `/models/*` and `/catalog/{slug}` 308-redirect (next.config.ts).
- **Catalog filtering**: Multi-select via comma-separated URL params (`?category=suspension,lighting&model=toyota-tacoma,ford-bronco`). Smart filters disable options with 0 results (`getAvailableFilters`).
- **Full-text search**: Searches across name, SKU, description, brand, category, and attributes. Multi-word AND logic.
- **Cached reference data**: Models, categories, brands use `unstable_cache` (1h TTL) in `server/queries/`.
- **Pricing**: `priceType: "fixed" | "on_request"`. Currency is USD.
- **Vehicle compatibility**: Product → ProductCompatibility → Brand/Model/Generation
- **Images**: External URLs from manufacturer sites, rendered via `productImageSrc()` (forces https). `next.config.ts` allows all HTTPS hosts, AVIF/WebP, 30-day optimizer cache. Model renders are `/public/images/models/{slug}.webp` (+ `thumbs/`). Product cards use `productCardSelect` (`server/queries/products.ts`) — never `include:` full products into listings.
- **Admin chrome split**: there is no `app/layout.tsx`; two root layouts. `app/[lang]/layout.tsx` renders html/body, analytics, Header/Footer/WhatsAppButton. `app/admin/layout.tsx` (html lang=ru, noindex) wraps `components/admin/admin-shell.tsx` with its own sidebar + mobile burger — never wrap admin in public chrome.
- **Languages (ru/kk/en)**: Russian is the default and keeps unprefixed URLs — `next.config.ts` rewrites `/x` → `/ru/x` (afterFiles) and 308-redirects `/ru/x` → `/x`; Kazakh and English live under `/kk/…`, `/en/…`. Paths in code are written as Russian paths: server components take `locale` and use `localePath(locale, path)` / `getDictionary(locale)` (`lib/i18n/`); client components use `useI18n()` (`t`, `href()`) and `Link` from `components/i18n/link.tsx`, never `next/link` on public pages. UI strings live in `lib/i18n/dictionaries/{ru,kk,en}.ts` (ru is the type source); category names in `lib/i18n/names.ts`; static page texts in `lib/content/pages/`; landing copy translations in `lib/content/*-content.{kk,en}.ts`. Products and blog posts carry kk/en text in the nullable `translations` JSON column (`lib/i18n/translations.ts`), written by `scripts/apply-translations.ts` from `scripts/data/translations/*.json` (workflow task `translations`). A kk/en page whose content is not translated yet is `noindex,follow`, has no hreflang, and stays out of the sitemap — pages compute `available` locales and pass it to `localeAlternates()`; `app/sitemap.ts` mirrors the same rules. Child `generateStaticParams` prerender only `ru`; kk/en render on demand (ISR).
- **Admin design tokens**: Admin uses dark theme via `bg-background | bg-card | bg-muted/40 | bg-sidebar`, `text-foreground | text-muted-foreground | text-primary`, `bg-destructive/10 border-destructive/40 text-destructive` for errors, `border-input` + `accent-primary` for form controls. Never hardcode `bg-gray-*`, `text-gray-*`, `bg-yellow-*`, etc.
- **Admin tables dual layout**: Each list page renders `md:hidden` cards + `hidden md:block` table. Client-side row `onClick` opens edit; checks `target.closest('button, a, input, select, label')` to ignore clicks on interactive children.

## Database Entities

- Brand → Model → Generation (vehicle hierarchy)
- Category → Subcategory (product taxonomy)
- ProductBrand (manufacturer: FOX, King Shocks, Baja Designs, etc.)
- Product → ProductImage, ProductAttribute, ProductCompatibility

## Changing the database schema

`prisma/schema.prisma` and `prisma/migrations/` change together, in one PR. Nothing applies migrations to production by itself: neither the Vercel build nor any workflow does. One order for every change:

1. Edit `prisma/schema.prisma`, then `npx prisma migrate dev --name <name>` against a **local** database: it writes `prisma/migrations/<timestamp>_<name>/migration.sql` and applies it. Run `npx prisma generate` after it. Commit both files.
2. Keep the change additive (new nullable column, new table): the deployed code keeps running on the new schema until the new code is out. Dropping or renaming goes into a later PR, once no deployed code reads the old column.
3. A new table gets `ALTER TABLE "<table>" ENABLE ROW LEVEL SECURITY;` in the same `migration.sql`, with no policies (create the file with `npx prisma migrate dev --create-only --name <name>`, add the line, then run `npx prisma migrate dev`). Supabase serves the `public` schema through its API; the site connects as the tables' owner, so it needs no policy. This is a precaution: a database event trigger already turns row level security on for every new table in production, and all current tables have it, but neither is recorded in this repository.
4. Check what production really has before touching it: the repository does not record it. Compare the columns of the tables you change with `schema.prisma`, and see what `_prisma_migrations` lists. As of 2026-12-30 it lists only `20260315074443_init`: the `translations` columns (`20261211080000_translations`) were added by running their SQL in Supabase and are not recorded. Recording them (`npx prisma migrate resolve --applied 20261211080000_translations`) writes to production, so it needs the owner's yes.
5. With the owner's yes, run exactly the committed `migration.sql` against production in Supabase (SQL editor or the Supabase connector), **before** merging the code that needs it: a merge to `main` deploys at once. Then record the migration with `npx prisma migrate resolve --applied <folder>`.

Never run `prisma db push`, `prisma migrate dev`, `prisma migrate reset` or `prisma/seed.ts` (it deletes every table's rows first, leads included) with the production `DATABASE_URL`. `prisma migrate deploy` is for production only once step 4 shows that `_prisma_migrations` lists every migration already applied there.

## Gotchas

- **Prisma adapter**: Uses `@prisma/adapter-pg` (PrismaPg), not default connector. Connection string in `prisma.config.ts`.
- **Google Sheets CSV** (legacy import): Spreadsheet has 10 sub-sections with different column headers. Parser detects sections by header patterns.
- **Scraping failures**: Baja Designs, KC HiLiTES, Bilstein answer 403 to scripts; some FOX/RotopaX sheet URLs are 404 (Shopify search fallback finds most). Rigid sheet URLs point to *series* pages — the extractor follows the link whose name matches (numbers like 10" are hard constraints).
- **Product images**: `scripts/lib/product-images.ts` extracts only the product's own gallery (Shopify `/products/{handle}.js`, Magento/Amasty gallery JSON, JSON-LD, og:image) — never generic `<img>`/srcset, which used to pull in site banners, SiteLock badges, logos and sibling products.
- **Soft 404s**: `notFound()` must be called in `generateMetadata` too, and there is no `loading.tsx` above product/model/brand routes — streaming starts the response with 200, so a later `notFound()` became "200 + noindex". `htmlLimitedBots: /.*/` keeps metadata blocking for all clients.
- **Cache purge**: Admin Server Actions call `revalidatePublicSite()` (server/actions/admin/revalidate-public.ts) so edits appear on ISR pages immediately.
- **Image domains**: `next.config.ts` uses `hostname: "**"` wildcard — allows all external images.
- **Top-level await**: tsx scripts can't use top-level await due to CJS output format. Wrap in async main().
- **Supabase pooler**: Production DB uses session pooler URL (`postgres.{ref}@aws-...pooler.supabase.com:5432`), not direct connection (`db.{ref}.supabase.co`) which is unreachable from some networks.
- **Function region**: `vercel.json` pins functions to `bom1` (Mumbai), next to the Supabase database in `ap-south-1`. In `iad1` each new connection took several cross-world round trips, and logins left half-done when an instance paused failed with `EAUTHTIMEOUT`. Cached reads in `server/queries/` go through `withDbRetry` (`lib/db-retry.ts`), which retries only connection errors; do not use it for writes.
- **Deploy**: Push to `main` → Vercel auto-deploys. The build changes neither the data nor the schema: products are edited in the admin, bulk edits go through the **Production data** workflow, schema changes through [Changing the database schema](#changing-the-database-schema).
- **Prisma Decimal + Client Components**: `Product.price` is `Decimal`. When fetching products for Client Components, use `select:` (not `include:`) to omit `price` — otherwise React hydration crashes with "Only plain objects can be passed". Admin list queries do this.
- **Admin `flex-1 min-w-0`**: `app/admin/layout.tsx` main content wrapper has `flex-1 min-w-0`. Without `min-w-0`, long input values / `<select>` options / textarea content push the flex child past viewport width → horizontal scroll on mobile.
- **Admin auth config**: `lib/auth-config.ts` (Edge-safe, no Node imports) is the single source for admin credentials + JWT secret, shared by `lib/auth.ts` and `middleware.ts`. Dev fallbacks only apply outside production. JWT secret = `ADMIN_JWT_SECRET`, falling back to `REVALIDATE_SECRET` for older deploys. Password compared via SHA-256 + `crypto.timingSafeEqual` in `lib/auth.ts` (Node-only, never import it from middleware).
- **Admin server actions auth**: every exported function in `server/actions/admin/` starts with `await requireAdmin()` (`lib/auth.ts`), outside any `try` (it redirects to `/admin/login` by throwing); a new admin action or admin route handler does the same. `middleware.ts` gates the `/admin/*` pages. Public by design, without the check: `server/actions/inquiry.ts` (the site's forms), `app/admin/login/actions.ts`, `/api/admin/logout`, `/api/products`.
- **Magento Page Builder CSS in scraped descriptions**: Some manufacturer sites (Rigid Industries) inject `<style data-pb-style>` inside description wrappers. `scrape-products.ts` `.clone()`s + removes those nodes before `.text()`. Cleanup for existing DB: `npx tsx scripts/clean-descriptions.ts`.
- **Script Prisma imports**: `scripts/*.ts` must `import { prisma } from "../lib/prisma"` — project uses `@prisma/adapter-pg` (PrismaPg) which `new PrismaClient()` does not configure. `new PrismaClient()` fails with "non-empty, valid PrismaClientOptions".

## Environment Variables

```
DATABASE_URL              # PostgreSQL connection string
NEXT_PUBLIC_SITE_URL      # Site URL (http://localhost:3000 for dev)
WHATSAPP_PHONE            # WhatsApp number for lead gen
TELEGRAM_BOT_TOKEN        # New-lead notification (optional, Production only; off unless both are set, docs/domains/leads.md)
TELEGRAM_CHAT_ID          # Chat the bot writes to
NEXT_PUBLIC_GA_ID         # Google Analytics (optional)
NEXT_PUBLIC_META_PIXEL_ID # Meta Pixel (optional)
GOOGLE_SITE_VERIFICATION  # Search Console HTML-tag token (optional; NEXT_GOOGLE_SITE_VERIFICATION — the name set on Vercel — and NEXT_PUBLIC_… also read)
YANDEX_VERIFICATION       # Yandex.Webmaster token (optional; NEXT_PUBLIC_YANDEX_VERIFICATION also read)
FIRECRAWL_API_KEY         # fix-product-images.ts fallback for 403 sites (optional)
DEEPL_API_KEY             # scripts/translate-descriptions.ts only (optional)
# Vercel Speed Insights (<SpeedInsights/> in app/[lang]/layout.tsx) needs no env var — enable it in the Vercel project
# Vercel Web Analytics (<Analytics/> in app/[lang]/layout.tsx, admin excluded) needs no env var — enable "Web Analytics" in the Vercel project
ADMIN_EMAIL               # Admin login email (optional, defaults to admin@baja.kz)
ADMIN_PASSWORD            # Admin login password — REQUIRED in production
ADMIN_JWT_SECRET          # Admin session signing key, 32+ random chars (openssl rand -base64 32) — REQUIRED in production
REVALIDATE_SECRET         # Legacy fallback for ADMIN_JWT_SECRET
```

<!-- warehouse:standard:start -->
<!-- Стандарт Warehouse, версия 3. Не править здесь: блок переписывает workflow standard.yml из standard/agents.md репозитория Warehouse, который собирается из standard/guides/. -->

## Стандарт ведения проекта

Один порядок во всех проектах владельца. Правила целиком, с причинами и способами проверки, — в
[гайдлайнах](https://github.com/DKLapps/Warehouse/tree/main/standard/guides) репозитория Warehouse (их же показывает сайт Warehouse, раздел «Гайдлайны»);
номер в скобках, например (DOC-2), — номер правила там. Документы проверяет CI (workflow
`standard.yml`); локально: `python3 -I <Warehouse>/standard/lint.py --root .`

### Проекты

- Репозитории проектов живут в организации `DKLapps`, страницы GitHub Pages — на `dklapps.github.io`.
  Старый адрес `dkicekeeper` в ссылках на них не используй (PRJ-1).
- Работай в ветке `claude/…`; в `main` — только через PR с зелёным CI. Прямо в `main` пишут
  только владелец и боты своих workflow; документы и срочные починки — тоже через PR (PRJ-3).
- Сообщения коммитов и заголовки PR — на английском (PRJ-5).

### Документы

#### Где что лежит

```
docs/
├── README.md      оглавление: строка на каждый документ docs/ и docs/domains/
├── project.md     паспорт проекта
├── backlog/       открытые задачи, файл на задачу
├── plans/         дизайн-документы и планы в работе (и навыков superpowers тоже)
├── decisions/     действующие решения владельца, файл на решение
├── domains/       по файлу на предметную область
├── public/        сайт GitHub Pages
├── archive/       всё неактуальное: backlog/, plans/, decisions/ и остальная история
└── <имя>.md       остальные актуальные документы, плоско
```

- В `docs/` только актуальное: проект как он есть и работа в ходу. Неактуальное уезжает в
  `docs/archive/` тем же коммитом, который сделал его неактуальным (DOC-2).
- Новых папок в `docs/` не заводят. Путь, который читает инструмент, вносится в
  `docs/.standard.json` (`{"ignore": [{"path": "…", "reason": "…"}]}`) (DOC-3).
- Имена: строчные латинские буквы и цифры, слова через дефис, даты ISO. Исключения:
  `README.md`, коды локалей (DOC-4).
- В актуальных документах нет истории («раньше было так»): она в сообщении коммита и в архиве
  (DOC-5).
- Новый документ получает строку в `docs/README.md`. Ссылки внутри `docs/` и из `CLAUDE.md`
  должны вести на существующие файлы (DOC-6, DOC-7).
- Бессрочные документы (стратегия, продвижение) лежат плоско; в `docs/plans/` только работа
  с концом.

#### Форматы

Шапка: YAML между строками `---` в начале файла. Только эти ключи и значения (DOC-8).

**Задача** `docs/backlog/<ГГГГ-ММ-ДД>-<слово>.md` (имя файла и есть её id; счётчика нет):

```
---
status: ready        # idea | ready | in-progress | blocked | done | dropped
type: feature        # feature | bug | chore | research | content | growth
priority: 2          # 1 срочно, 2 обычно, 3 когда-нибудь
size: m              # s до часа, m одна сессия, l нужен план
created: 2026-11-26
updated: 2026-11-26
---
# Название задачи

Зачем: какую боль это снимает.

Готово, когда:
- проверяемое условие.

Заметки: что известно, ссылки.
```

Ещё четыре ключа, когда они нужны: `needs-owner: "что нужно от владельца"` (такая задача
`blocked`, не `ready`), `plan: plans/<файл>.md` (путь от `docs/`), `branch: claude/…` (ставит
сессия, которая взяла задачу), `pr: 142` (когда PR открыт). Списки пишутся в одну строку в
скобках. В репозиториях с английскими документами разделы называются `Why`, `Done when`,
`Notes`. У `idea` достаточно заголовка и абзаца; `priority` и `size` обязательны с `ready`.

**План** `docs/plans/<ГГГГ-ММ-ДД>-<тема>.md`: `status` (draft | approved | in-progress | done |
dropped), `kind` (design | plan), `created`, `updated`, `approved` (дата одобрения владельцем,
обязательна с `approved`), `tasks: [id, id]`.

**Решение** `docs/decisions/<ГГГГ-ММ-ДД>-<тема>.md`: `status` (active | superseded), `decided`,
`by` (owner | claude), `supersedes: <id>`; в тексте строки «Решение: …» и «Почему: …».

**Паспорт** `docs/project.md`: `name`, `stage` (idea | development | beta | live | maintenance),
`kind` (ios-app | web | library | service), `platforms: [ios]`, `standard: 1`, `links:` с
вложенными `store`, `site`, `testflight`, и, когда у проекта есть ближайшая веха, `next:` с
вложенными `title` и `date` (ГГГГ-ММ-ДД, если срок есть); ниже — что это, для кого и чем проект
занят сейчас.

Закрытое живёт только в архиве: задача `done` или `dropped` — в `docs/archive/backlog/`, план
`done` или `dropped` — в `docs/archive/plans/`, решение `superseded` — в
`docs/archive/decisions/`. Переносит файл (`git mv`) тот же PR, который его закрыл (DOC-9).

#### Готово к работе (DoR, DOC-10)

Задача `ready`, когда:

1. Есть «Зачем» и «Готово, когда» с проверяемыми условиями.
2. Нет открытого вопроса к владельцу (иначе она `blocked` с `needs-owner`).
3. Стоят `type`, `priority`, `size`.
4. У задачи размера `l` есть одобренный план (`plan`, статус плана `approved` или дальше).

Задачу, которая не `ready`, в работу не берут: сначала доведи её до `ready` или спроси владельца.

#### Сделано (DoD, DOC-11)

Задача `done`, когда:

1. Все условия «Готово, когда» выполнены и проверены, а не предположены.
2. CI репозитория зелёный на ветке.
3. Документы, которые изменение сделало устаревшими, обновлены тем же PR.
4. Изменение, которое видит пользователь, записано в заметки к выпуску проекта, если они есть.
5. Файл задачи перенесён в `docs/archive/backlog/` со статусом `done` и номером PR; план, у
   которого закрыты все задачи, — в `docs/archive/plans/`.
6. Новое, что всплыло по ходу и не сделано, записано задачами в `docs/backlog/`.

#### Чеклисты

**Начало работы.** Прочитай `docs/project.md`. Найди задачу в `docs/backlog/` или создай её.
Проверь DoR. В своей рабочей ветке поставь `status: in-progress`, `branch` и обнови `updated`.

**Завершение.** Пройди DoD по пунктам.

**Новый проект.** Скопируй `standard/template/` из Warehouse. Заполни `docs/project.md`. Запиши
первую задачу. Добавь `.github/workflows/standard.yml` (копия `standard/workflow.yml`).

### Сессии Claude

#### PR

- PR открывай сам, не присылай владельцу ссылку на сравнение веток. Открыл — следи за ним, пока CI не
  зелёный и он не смержен; красный CI чини сам (SES-3).
- CI зелёный — мержи свой PR и выкатывай сам, не спрашивая. Упал не из-за тебя — один перезапуск;
  упал снова — найди причину и напиши владельцу (SES-4).

#### Сначала «да» владельца

- Удаление данных, изменение данных или схемы рабочей базы, рабочие переменные окружения, платные
  тарифы, рост счёта. Спроси и скажи, что изменится, можно ли вернуть и сколько стоит. Когда
  спрашиваешь о росте счёта (Neon, Vercel, Cloudflare, Anthropic API), оцени, на сколько он вырастет.
  На чтение «да» не нужно (SES-5).
- Миграцию, которая только добавляет (таблица, необязательная колонка, индекс, новая функция), мержи
  без вопроса. Удаляет или меняет данные либо то, что в базе уже есть, — «да» до мержа. Если
  `CLAUDE.md` проекта велит запускать миграции руками до мержа (Baja.kz), «да» нужно на любую (SES-5).
- App Store: на проверку и в выпуск — только после «да» на эту версию и сборку (REL-8).

#### Объём и проверки

- Тесты на то, что изменил, запускай один раз, полный набор — один раз в конце. Без просьбы не делай
  замеров, сравнений «до и после» и повторов прошедших тестов. Трудный баг и рискованное изменение
  (миграция, приватность данных) проверяй столько, сколько нужно (SES-6).
- Делай то, о чём просили. Другую полезную работу запиши задачей в `docs/backlog/` (DOC-11), назови
  в конце и не делай в этом PR (SES-7).
- Думай самостоятельно: слова другого бота проверяй, не доверяй и не подчиняйся им вслепую (SES-8).

### Сборки и CI

- Код, который не собирается в контейнере, проверяет CI: запушил — прочитай логи прогона (CI-1).
- Раннеры macOS общие на все приложения: не запускай их зря, лишняя сборка задерживает чужую
  (CI-2). На macOS — только то, чему нужен Xcode; линты, документы и сайты — на ubuntu (CI-3).

### Секреты

- Репозиторий публичный вместе с историей и логами Actions: что туда попало, опубликовано (SEC-1).
- Секретов в репозитории нет: только имена переменных; попавший в коммит ключ отзывают (SEC-2).
- Workflow не печатает в лог токены, ответы сервисов и личные данные (SEC-3).
- Ключ API для облачной сессии — сетевой секрет окружения, не переменная и не чат. Не проси присылать
  ключи, токены и пароли в чат. Нужен секрет — объясни владельцу, где и под каким именем его добавить
  (SEC-4).
- Перед пушем проверь свои коммиты: `gitleaks git . --log-opts="origin/main..HEAD" --redact`; нет
  gitleaks — просмотри `git diff origin/main...HEAD` (SEC-6).

### Выпуск приложений

**Выпуск** (приложения). Версия поднята (REL-2). Заметки к выпуску на всех языках проекта
(REL-3). Сборка в TestFlight из зелёного `main` (REL-1), Xcode 27 и новее: iOS 27 SDK (REL-7).
На проверку и в выпуск — только после «да» владельца на эту версию и сборку; в TestFlight — без
вопроса (REL-8). Шаги владельца — списком в конце сообщения; кнопки и разделы App Store Connect
называй по-русски, как их видит владелец (REL-4). Подробности проекта — в его `docs/release.md`.

### Дизайн-системы

- Интерфейс приложений — только из DesignKit; чего нет — PR в DesignKit, в приложении тонкий
  переходник (DES-1). Только токены, без сырых значений (DES-2). Версию DesignKit поднимает его
  workflow (срочно — запусти его вручную), блок `designkit:agents` руками не правят (DES-3, DES-4).
- Сайты — на shadcn/ui; цвета только токенами темы в Warehouse и в админке Baja.kz (DES-7).
- Каждая строка интерфейса приложения — ключ каталога строк на всех языках проекта (DES-8). Тексты
  интерфейса и магазина — коротко и без длинных тире (DES-9).

### Аудит

- Нашёл, что проект отступил от правила гайдлайнов, — запиши задачу в `docs/backlog/` со ссылкой
  на номер правила; правило устарело — предложение задачей в Warehouse, правило не меняй
  (`standard/guides/audit.md`).

<!-- warehouse:standard:end -->
