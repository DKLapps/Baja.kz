import type { Metadata } from "next";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";

export const dynamic = "force-dynamic";
import { getFeaturedProducts } from "@/server/queries/products";
import { getModels } from "@/server/queries/models";
import { getCategories } from "@/server/queries/categories";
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

export const metadata: Metadata = {
  title: `${SITE_NAME} — Автодетали из США для пикапов и SUV`,
  description: SITE_DESCRIPTION,
};

export default async function HomePage() {
  let featuredProducts: Awaited<ReturnType<typeof getFeaturedProducts>> = [];
  let models: Awaited<ReturnType<typeof getModels>> = [];
  let categories: Awaited<ReturnType<typeof getCategories>> = [];

  try {
    [featuredProducts, models, categories] = await Promise.all([
      getFeaturedProducts(),
      getModels(),
      getCategories(),
    ]);
  } catch {
    // DB unavailable — render with empty data
  }

  return (
    <>
      <HeroSection />
      <ModelSelector models={models} />
      <CategoryGrid categories={categories} />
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
