import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDuplicateProductCanonicals, getProductBySlug } from "@/server/queries/products";
import { defaultOgImage, localeAlternates } from "@/lib/metadata";
import { LOCALES, OG_LOCALE, toLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName, subcategoryName } from "@/lib/i18n/names";
import { localizeProduct, productTranslated } from "@/lib/i18n/translations";
import { productImageSrc } from "@/lib/images";
import {
  descriptionParagraphs,
  productHeading,
  productSeoDescription,
  productSeoTitle,
} from "@/lib/product-text";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo } from "@/components/product/product-info";
import { CompatibilityTable } from "@/components/product/compatibility-table";
import { ProductAttributes } from "@/components/product/product-attributes";
import { RelatedProducts } from "@/components/product/related-products";
import { StickyProductCta } from "@/components/product/sticky-product-cta";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd, createProductJsonLd } from "@/components/seo/json-ld";

export const revalidate = 3600;

/**
 * No paths at build time, but declaring the function makes product pages ISR:
 * rendered on the first visit, then served from the cache for an hour.
 * Without it Next rendered every request dynamically (no-store, 1–4 s TTFB),
 * and Googlebot slows its crawl on a slow site.
 */
export async function generateStaticParams() {
  return [];
}

type ProductPageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

async function loadProduct(slug: string) {
  try {
    return await getProductBySlug(slug);
  } catch {
    return null; // DB unavailable
  }
}

/** Identical pages listed under several slugs canonicalize to one of them. */
async function canonicalSlug(slug: string) {
  try {
    return (await getDuplicateProductCanonicals())[slug] ?? slug;
  } catch {
    return slug;
  }
}

/** The product in the page language: translated texts, category names, heading. */
function localized(product: NonNullable<Awaited<ReturnType<typeof loadProduct>>>, locale: Locale) {
  // heading is built from the Russian record (its vehicle attribute)
  const heading = productHeading(product, locale);
  const p = localizeProduct(product, locale);
  return {
    ...p,
    heading: locale === "ru" || p.name === product.name ? heading : productHeading({ ...product, name: p.name }, locale),
    category: { ...p.category, name: categoryName(locale, p.category.slug, p.category.name) },
    subcategory: p.subcategory && { ...p.subcategory, name: subcategoryName(locale, p.subcategory.slug, p.subcategory.name) },
  };
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const raw = await loadProduct(slug);
  // notFound() here (not just in the page) so the response is a real 404,
  // not a 200 + noindex soft-404.
  if (!raw) notFound();
  const product = localized(raw, locale);

  const title = productSeoTitle(product, locale, product.heading);
  const description = productSeoDescription(product, locale, product.heading);
  const canonical = await canonicalSlug(product.slug);
  // kk/en pages join the index once the description is translated
  const available = LOCALES.filter((l) => productTranslated(raw, l));
  const alternates = localeAlternates(`/product/${canonical}`, locale, available);
  const image = product.ogImage ?? (product.images[0] && productImageSrc(product.images[0].url));

  return {
    title,
    description,
    alternates,
    robots: available.includes(locale) ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      type: "website",
      locale: OG_LOCALE[locale],
      images: image ? [{ url: image, alt: product.name }] : [defaultOgImage(locale)],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.product;
  const raw = await loadProduct(slug);
  if (!raw) notFound();
  const product = localized(raw, locale);
  const translated = productTranslated(raw, locale);

  const heading = product.heading;
  const paragraphs = descriptionParagraphs(product.description);
  const price = product.price != null ? Number(product.price) : null;

  const productJsonLd = createProductJsonLd({
    name: heading,
    slug: product.slug,
    description: product.shortDescription ?? paragraphs[0] ?? null,
    sku: product.sku,
    brandName: product.productBrand?.name,
    categoryName: product.category.name,
    images: product.images.map((i) => productImageSrc(i.url)),
    priceType: product.priceType,
    price,
    currency: product.currency,
    status: product.status,
  }, locale);

  const hasAttributes = product.attributes.length > 0;
  const hasCompatibilities = product.compatibilities.length > 0;
  const hasShippingInfo =
    !!product.shippingNotes ||
    !!product.installationNotes ||
    !!product.warrantyNotes;

  const sections = [
    { id: "description", label: t.description, show: true },
    { id: "specs", label: t.specs, show: hasAttributes },
    { id: "compatibility", label: t.compatibility, show: hasCompatibilities },
    { id: "shipping", label: t.shippingWarranty, show: hasShippingInfo },
  ].filter((s) => s.show);

  const categoryHref = `/catalog?category=${product.category.slug}`;

  return (
    <>
      {productJsonLd && <JsonLd data={productJsonLd} />}

      {/* Breadcrumbs — real links + BreadcrumbList JSON-LD */}
      <div className="hidden bg-muted/30 md:block">
        <div className="mx-auto max-w-7xl px-4 py-3 md:px-6">
          <Breadcrumbs
            className="text-xs"
            currentPath={`/product/${product.slug}`}
            items={[
              { label: t.catalog, href: "/catalog" },
              { label: product.category.name, href: categoryHref },
              ...(product.subcategory
                ? [
                    {
                      label: product.subcategory.name,
                      href: `${categoryHref}&subcategory=${product.subcategory.slug}`,
                    },
                  ]
                : []),
              { label: heading },
            ]}
            locale={locale}
          />
        </div>
      </div>

      {/* Main: Gallery + Info */}
      <section className="py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <ProductGallery images={product.images} productName={heading} />
            <ProductInfo product={{ ...product, name: heading }} locale={locale} />
          </div>
        </div>
      </section>

      {/* In-page navigation (desktop) */}
      {sections.length > 1 && (
        <nav
          aria-label={t.sections}
          className="sticky top-16 z-30 hidden border-y border-border bg-background/95 backdrop-blur md:block"
        >
          <div className="mx-auto flex max-w-7xl gap-1 px-4 md:px-6">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      {/* Content sections — rendered once for all breakpoints */}
      <div className="mx-auto max-w-7xl divide-y divide-border px-4 md:px-6">
        <section id="description" className="scroll-mt-32 py-6 md:py-10">
          <h2 className="mb-3 text-base font-semibold md:mb-4 md:text-xl">{t.description}</h2>
          {!translated && (
            <p className="mb-3 text-xs text-muted-foreground">{t.untranslated}</p>
          )}
          {paragraphs.length > 0 ? (
            <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-foreground/90 md:text-base">
              {paragraphs.map((p, i) => (
                <p key={i} lang={translated ? undefined : "ru"} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {product.shortDescription ||
                t.noDescription}
            </p>
          )}
        </section>

        {hasAttributes && (
          <section id="specs" className="scroll-mt-32 py-6 md:py-10">
            <h2 className="mb-3 text-base font-semibold md:mb-4 md:text-xl">{t.specs}</h2>
            <div className="max-w-3xl">
              <ProductAttributes attributes={product.attributes} locale={locale} />
            </div>
          </section>
        )}

        {hasCompatibilities && (
          <section id="compatibility" className="scroll-mt-32 py-6 md:py-10">
            <h2 className="mb-3 text-base font-semibold md:mb-4 md:text-xl">{t.compatibility}</h2>
            <CompatibilityTable compatibilities={product.compatibilities} locale={locale} />
          </section>
        )}

        {hasShippingInfo && (
          <section id="shipping" className="scroll-mt-32 py-6 md:py-10">
            <h2 className="mb-3 text-base font-semibold md:mb-4 md:text-xl">{t.shippingWarranty}</h2>
            <div className="grid max-w-4xl gap-4 text-sm leading-relaxed md:grid-cols-3 md:gap-6">
              {product.shippingNotes && (
                <div>
                  <h3 className="mb-1 font-medium">{t.shipping}</h3>
                  <p className="text-muted-foreground">{product.shippingNotes}</p>
                </div>
              )}
              {product.installationNotes && (
                <div>
                  <h3 className="mb-1 font-medium">{t.installation}</h3>
                  <p className="text-muted-foreground">{product.installationNotes}</p>
                </div>
              )}
              {product.warrantyNotes && (
                <div>
                  <h3 className="mb-1 font-medium">{t.warranty}</h3>
                  <p className="text-muted-foreground">{product.warrantyNotes}</p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Related products */}
      <div className="pb-20 md:pb-0">
        <Suspense fallback={null}>
          <RelatedProducts
            productId={product.id}
            categoryId={product.categoryId}
            locale={locale}
          />
        </Suspense>
      </div>

      {/* Sticky mobile CTA */}
      <StickyProductCta
        productName={heading}
        price={product.price?.toString() ?? null}
        priceType={product.priceType}
        currency={product.currency}
      />
    </>
  );
}
