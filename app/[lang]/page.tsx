import type { Metadata } from "next";
import { defaultOgImage, localeAlternates } from "@/lib/metadata";
import { OG_LOCALE, toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getFeaturedProducts } from "@/server/queries/products";
import { getCachedModels } from "@/server/queries/models";
import { getCachedCategories } from "@/server/queries/categories";
import { JsonLd, createOrganizationJsonLd, createWebSiteJsonLd } from "@/components/seo/json-ld";
import { HeroSection } from "@/components/blocks/hero-section";
import { ModelSelector } from "@/components/blocks/model-selector";
import { CategoryGrid } from "@/components/blocks/category-grid";
import { FeaturedProducts } from "@/components/blocks/featured-products";
import { WhyUs } from "@/components/blocks/why-us";
import { HowToOrder } from "@/components/blocks/how-to-order";
import { BrandCarousel } from "@/components/blocks/brand-carousel";
import { FaqSection } from "@/components/blocks/faq-section";
import { SeoTextBlock } from "@/components/blocks/seo-text-block";
import { QuickInquiryForm } from "@/components/forms/quick-inquiry-form";

// Static + hourly ISR: the home page used to be force-dynamic (DB hit per visit)
export const revalidate = 3600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const { meta } = getDictionary(locale);
  const alternates = localeAlternates("/", locale);
  return {
    title: { absolute: `${meta.homeTitle} | Baja` },
    description: meta.siteDescription,
    alternates,
    openGraph: {
      title: meta.homeTitle,
      description: meta.siteDescription,
      url: alternates.canonical as string,
      type: "website",
      locale: OG_LOCALE[locale],
      images: [defaultOgImage(locale)],
    },
  };
}

export default async function HomePage({ params }: Props) {
  const locale = toLocale((await params).lang);
  const t = getDictionary(locale);
  let featuredProducts: Awaited<ReturnType<typeof getFeaturedProducts>> = [];
  let models: Awaited<ReturnType<typeof getCachedModels>> = [];
  let categories: Awaited<ReturnType<typeof getCachedCategories>> = [];

  try {
    [featuredProducts, models, categories] = await Promise.all([
      getFeaturedProducts(),
      getCachedModels(),
      getCachedCategories(),
    ]);
  } catch {
    // DB unavailable — render with empty data
  }

  return (
    <>
      <JsonLd data={[createOrganizationJsonLd(), createWebSiteJsonLd(locale)]} />
      <HeroSection locale={locale} />
      <CategoryGrid categories={categories} locale={locale} />
      {/* Client component: pass only what it renders (RSC payload size) */}
      <ModelSelector
        models={models.map((m) => ({
          slug: m.slug,
          displayName: m.displayName,
          yearFrom: m.yearFrom,
          yearTo: m.yearTo,
          brand: { slug: m.brand.slug, name: m.brand.name },
        }))}
      />
      <FeaturedProducts products={featuredProducts} locale={locale} />

      <section className="bg-muted/50 py-12 md:py-16">
        <div className="container mx-auto max-w-lg px-4">
          <h2 className="mb-6 text-center text-2xl font-bold md:text-3xl">
            {t.home.inquiryTitle}
          </h2>
          <p className="mb-8 text-center text-muted-foreground">
            {t.home.inquirySubtitle}
          </p>
          <QuickInquiryForm />
        </div>
      </section>

      <WhyUs locale={locale} />
      <HowToOrder locale={locale} />
      <BrandCarousel locale={locale} />
      <FaqSection locale={locale} />
      <SeoTextBlock locale={locale} />
    </>
  );
}
