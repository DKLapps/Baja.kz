import type { Metadata } from "next";
import { SITE_DESCRIPTION } from "@/lib/constants";
import { absoluteUrl, DEFAULT_OG_IMAGE } from "@/lib/metadata";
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

const HOME_TITLE = "Тюнинг и запчасти из США для пикапов и внедорожников в Казахстане";

export const metadata: Metadata = {
  title: { absolute: `${HOME_TITLE} | Baja` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    type: "website",
    locale: "ru_KZ",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function HomePage() {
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
      <JsonLd data={[createOrganizationJsonLd(), createWebSiteJsonLd()]} />
      <HeroSection />
      <CategoryGrid categories={categories} />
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
      <FeaturedProducts products={featuredProducts} />

      <section className="bg-muted/50 py-12 md:py-16">
        <div className="container mx-auto max-w-lg px-4">
          <h2 className="mb-6 text-center text-2xl font-bold md:text-3xl">
            Оставьте заявку
          </h2>
          <p className="mb-8 text-center text-muted-foreground">
            Опишите, какую деталь вы ищете, и мы свяжемся с вами
          </p>
          <QuickInquiryForm />
        </div>
      </section>

      <WhyUs />
      <HowToOrder />
      <BrandCarousel />
      <FaqSection />
      <SeoTextBlock />
    </>
  );
}
