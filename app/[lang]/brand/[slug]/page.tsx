import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Link } from "@/components/i18n/link";
import { defaultOgImage, localeAlternates } from "@/lib/metadata";
import { LOCALES, OG_LOCALE, toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { categoryName } from "@/lib/i18n/names";
import { fmt, plural } from "@/lib/i18n/format";
import { getProductBrandBySlug, getProductBrands } from "@/server/queries/brands";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { YouTubeFacade } from "@/components/blocks/youtube-facade";
import { getBrandVideo, getBrandLogo, getBrandCopy } from "@/lib/brand-content";
import { LandingContent } from "@/components/blocks/landing-content";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

export const revalidate = 3600;

type BrandPageProps = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (params.lang !== "ru") return [];
  try {
    const brands = await getProductBrands();
    return brands.map((b) => ({ slug: b.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.brandPage;
  let brand: Awaited<ReturnType<typeof getProductBrandBySlug>> = null;
  try {
    brand = await getProductBrandBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!brand) notFound();
  const count = plural(locale, brand.products.length, dict.catalogPage.productCount);
  const title = fmt(t.metaTitle, { brand: brand.name });
  // the admin's brand description is Russian
  const description = brand.description && locale === "ru"
    ? fmt(t.metaDescriptionWithText, { text: brand.description, count, brand: brand.name })
    : fmt(t.metaDescription, { count, brand: brand.name });
  // kk/en join the index once the brand copy is translated
  const available = brand.products.length === 0 ? [] : LOCALES.filter((l) => l === "ru" || !!getBrandCopy(brand.slug, l));
  const alternates = localeAlternates(`/brand/${brand.slug}`, locale, available);
  return {
    title,
    description,
    alternates,
    robots: available.includes(locale) ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: alternates.canonical as string, type: "website", locale: OG_LOCALE[locale], images: [defaultOgImage(locale)] },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.brandPage;

  let brand: Awaited<ReturnType<typeof getProductBrandBySlug>> = null;
  try {
    brand = await getProductBrandBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!brand) notFound();

  const logo = getBrandLogo(slug);
  const video = getBrandVideo(slug);
  const copy = getBrandCopy(slug, locale);

  // Group products by category, preserving insertion order
  const groups = new Map<string, { name: string; products: typeof brand.products }>();
  for (const p of brand.products) {
    const key = p.category.slug;
    const g = groups.get(key) ?? { name: categoryName(locale, p.category.slug, p.category.name), products: [] };
    g.products.push(p);
    groups.set(key, g);
  }
  const categoryGroups = [...groups.entries()];

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-muted/40 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <Breadcrumbs
            currentPath={`/brand/${brand.slug}`}
            items={[{ label: t.brands }, { label: brand.name }]}
            locale={locale}
          />
        </div>
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 md:flex-row md:items-center md:gap-8 md:px-6">
          {logo ? (
            <div className="flex h-20 w-40 shrink-0 items-center justify-center rounded-xl bg-white px-5">
              <Image
                src={`/images/brands/${logo.file}`}
                alt={brand.name}
                width={160}
                height={64}
                className={`max-h-12 w-auto object-contain ${logo.invert ? "[filter:invert(1)]" : ""}`}
              />
            </div>
          ) : null}
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{brand.name}</h1>
            {brand.description && locale === "ru" && (
              <p className="mt-2 max-w-2xl text-muted-foreground md:text-lg">
                {brand.description}
              </p>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {fmt(t.inCatalog, { count: plural(locale, brand.products.length, dict.catalogPage.productCount) })}
            </p>
          </div>
        </div>
      </section>

      {/* Video */}
      {video && (
        <section className="py-10 md:py-14">
          <div className="mx-auto max-w-4xl px-4 md:px-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
              <YouTubeFacade videoId={video} title={fmt(t.video, { brand: brand.name })} />
            </div>
          </div>
        </section>
      )}

      {/* Products grouped by category */}
      {categoryGroups.length > 0 ? (
        <div className="py-6 md:py-10">
          {categoryGroups.map(([catSlug, group]) => (
            <section key={catSlug} className="py-6">
              <div className="mx-auto max-w-7xl px-4 md:px-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                    {group.name}
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={`/catalog?brand=${slug}&category=${catSlug}`} />}
                  >
                    {fmt(dict.modelPage.all, { n: group.products.length })}
                  </Button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.products.slice(0, 8).map((product) => (
                    <ProductCard key={product.slug} product={product} locale={locale} />
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 text-center text-muted-foreground md:px-6">
            {t.soon}
          </div>
        </section>
      )}

      {copy && (
        <LandingContent
          title={fmt(t.about, { brand: brand.name })}
          paragraphs={copy.about}
          itemsTitle={t.lines}
          items={copy.lines.map((l) => ({ title: l.name, text: l.text }))}
        />
      )}
    </>
  );
}
