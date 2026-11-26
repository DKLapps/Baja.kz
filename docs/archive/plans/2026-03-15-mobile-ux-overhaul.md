# Mobile UX Overhaul Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Dramatically improve mobile UX across all pages — better product browsing density, stronger CTAs, reduced scroll waste, and polished interactions.

**Architecture:** Pure CSS/component changes. No new dependencies except Google Font (Barlow). All changes are backward-compatible with existing desktop layouts using Tailwind responsive prefixes.

**Tech Stack:** Next.js 16, Tailwind CSS 4, React 19, Lucide icons

---

### Task 1: Viewport-fit cover + Barlow font

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Step 1: Add viewport metadata with viewportFit cover**

In `app/layout.tsx`, add viewport export:
```tsx
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
};
```

**Step 2: Switch from Inter to Barlow font**

In `app/layout.tsx`:
- Replace `import { Inter } from "next/font/google"` with `import { Barlow } from "next/font/google"`
- Replace `const inter = Inter({ variable: "--font-sans", subsets: ["latin", "cyrillic"] })` with:
```tsx
const barlow = Barlow({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});
```
- Replace `inter.variable` with `barlow.variable` in className

**Step 3: Commit**

---

### Task 2: Compact hero section for mobile

**Files:**
- Modify: `components/blocks/hero-section.tsx`

**Step 1: Reduce mobile padding and increase CTA size**

Change `py-20 md:py-28 lg:py-32` to `py-12 md:py-24 lg:py-32`
Change CTA buttons from `h-11 px-6 text-sm` to `h-12 w-full sm:w-auto px-8 text-base font-semibold`
Change subtitle from `text-base` to `text-sm md:text-base`

**Step 2: Commit**

---

### Task 3: 2-column product grid on mobile + compact cards

**Files:**
- Modify: `components/catalog/product-grid.tsx`
- Modify: `components/product/product-card.tsx`

**Step 1: Add grid-cols-2 to mobile grid**

In `product-grid.tsx` line 66, change:
`grid gap-4 sm:grid-cols-2 lg:grid-cols-3` → `grid grid-cols-2 gap-3 lg:grid-cols-3`

**Step 2: Make product card responsive — compact on mobile, full on desktop**

In `product-card.tsx`:
- Image aspect: `aspect-[4/3]` → `aspect-square sm:aspect-[4/3]`
- Content padding: `p-4` → `p-2.5 sm:p-4`
- Brand text: `text-xs` → `text-[11px] sm:text-xs`
- Title: `text-sm` → `text-xs sm:text-sm`
- Badge: keep `text-[11px]`
- Price: `text-base` → `text-sm sm:text-base`
- "Подробнее" button: hide on mobile, show on sm+ (since entire card is clickable link)
  - Add `hidden sm:flex` to the button div

**Step 3: Update image sizes hint**

Change `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"`
to `sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"`

**Step 4: Commit**

---

### Task 4: Compact categories (2-column grid on mobile)

**Files:**
- Modify: `components/blocks/category-grid.tsx`

**Step 1: Change grid to 2-col on small, 3-col on sm+**

Change `grid gap-4 sm:grid-cols-3` → `grid grid-cols-2 gap-3 sm:grid-cols-3`
Reduce mobile padding: `p-6` → `p-4 sm:p-6`
Section padding: `py-16 md:py-20` → `py-10 md:py-20`

**Step 2: Commit**

---

### Task 5: Reduce section spacing on homepage

**Files:**
- Modify: `components/blocks/model-selector.tsx`
- Modify: `components/blocks/featured-products.tsx`

**Step 1: Tighten mobile section padding**

In `model-selector.tsx`: `py-16 md:py-20` → `py-10 md:py-20`
In `featured-products.tsx`: `py-16 md:py-20` → `py-10 md:py-20`
In `featured-products.tsx` grid: `grid gap-4 sm:grid-cols-2 lg:grid-cols-4` → `grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4`

**Step 2: Commit**

---

### Task 6: Sticky bottom CTA on product page

**Files:**
- Create: `components/product/sticky-product-cta.tsx`
- Modify: `app/(public)/product/[slug]/page.tsx`

**Step 1: Create sticky CTA component**

```tsx
"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

type StickyProductCtaProps = {
  productName: string;
  price: unknown;
  priceType: string;
  currency: string | null;
};

function formatPrice(price: unknown, currency: string | null): string {
  const num = Number(price);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: currency || "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function StickyProductCta({ productName, price, priceType, currency }: StickyProductCtaProps) {
  const whatsappMessage = `Здравствуйте! Интересует товар: ${productName}.`;
  const whatsappUrl = getWhatsAppUrl(whatsappMessage);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm md:hidden">
      <div className="flex items-center gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex-1">
          {priceType === "fixed" && price ? (
            <span className="text-lg font-bold">{formatPrice(price, currency)}</span>
          ) : (
            <span className="text-sm font-medium text-amber-600">Цена по запросу</span>
          )}
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-600 active:bg-amber-700"
        >
          <MessageCircle className="size-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
```

**Step 2: Add to product page**

In `app/(public)/product/[slug]/page.tsx`, import and render `StickyProductCta` after the closing `</>`:
- Add `<StickyProductCta>` with price/name props at the bottom, inside the fragment
- Add `pb-20 md:pb-0` to the main product section to prevent content from being hidden behind sticky bar

**Step 3: Commit**

---

### Task 7: Add search to mobile navigation

**Files:**
- Modify: `components/layout/mobile-nav.tsx`

**Step 1: Add search input at top of mobile nav**

After the header div and before main navigation, add a search form:
```tsx
<div className="px-4 pt-3 pb-1">
  <form action="/catalog" className="relative">
    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    <input
      type="text"
      name="search"
      placeholder="Поиск запчастей..."
      className="h-11 w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-accent focus:ring-1 focus:ring-accent"
    />
  </form>
</div>
```

Import `Search` from lucide-react (already imported in the file? Check — no, not imported. Add it.)

**Step 2: Commit**

---

### Task 8: Accordion footer on mobile

**Files:**
- Modify: `components/layout/footer.tsx`

**Step 1: Create mobile accordion footer**

Convert footer sections to use collapsible sections on mobile:
- Wrap the grid columns 2-4 in a client component `FooterAccordion`
- On mobile, show section headers as clickable buttons that toggle content
- On desktop (sm+), show all content expanded as before
- Use simple CSS approach: `hidden sm:block` for desktop + client toggle for mobile

Create an inner client component or a separate `footer-accordion.tsx`:
```tsx
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      {/* Mobile: clickable header */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-3 sm:hidden"
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider">{title}</h3>
        <ChevronDown className={`size-4 text-header-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {/* Mobile: collapsible content */}
      <div className={`overflow-hidden transition-all sm:!max-h-none sm:!opacity-100 ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        {children}
      </div>
      {/* Desktop: always-visible header */}
      <h3 className="mb-4 hidden text-sm font-semibold uppercase tracking-wider sm:block">{title}</h3>
    </div>
  );
}
```

**Step 2: Update Footer to use FooterSection**

Replace each column's `<h3>` + `<ul>` with `<FooterSection title="..."><ul>...</ul></FooterSection>`

**Step 3: Commit**

---

### Task 9: Improve pagination

**Files:**
- Modify: `components/catalog/product-grid.tsx`

**Step 1: Larger pagination buttons on mobile**

Change pagination buttons from `size="sm"` to `size="default"`
Add product count display above pagination: `Показано {products.length} из {total} товаров`
(Need to pass `total` as prop)

Actually, total is not currently passed. Keep it simple — just change button sizes and add total count to the page indicator.

Change `size="sm"` → remove size prop (defaults to medium)
Change page indicator to show actual count

**Step 2: Commit**

---

### Task 10: Improve loading skeleton for mobile

**Files:**
- Modify: `app/(public)/loading.tsx`

**Step 1: Make skeleton match 2-col mobile grid**

Change grid to `grid grid-cols-2 gap-3 lg:grid-cols-4`
Change item count from 8 to 6
Change `aspect-square` to `aspect-square` (keep) but reduce text skeleton sizes

**Step 2: Commit**

---

## Execution Order

Tasks 1-5 can be done in parallel (independent files).
Task 6 depends on nothing.
Tasks 7-10 can be done in parallel.
