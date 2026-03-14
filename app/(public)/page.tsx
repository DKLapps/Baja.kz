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

export const metadata: Metadata = {
  title: `${SITE_NAME} — Автодетали из США для пикапов и SUV`,
  description: SITE_DESCRIPTION,
};

export default async function HomePage() {
  const [featuredProducts, models, categories] = await Promise.all([
    getFeaturedProducts(),
    getModels(),
    getCategories(),
  ]);

  return (
    <>
      <HeroSection />
      <ModelSelector models={models} />
      <CategoryGrid categories={categories} />
      <FeaturedProducts products={featuredProducts} />
      <WhyUs />
      <HowToOrder />
      <BrandCarousel />
      <FaqSection />
      <SeoTextBlock />
    </>
  );
}
