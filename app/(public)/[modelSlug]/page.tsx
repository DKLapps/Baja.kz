import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { absoluteUrl, cleanTitle } from "@/lib/metadata";
import { formatYearRange } from "@/lib/product-text";
import { getModels, getModelBySlug, getModelWithProducts, getModelCategories } from "@/server/queries/models";
import { JsonLd, createBreadcrumbJsonLd } from "@/components/seo/json-ld";
import { LandingContent } from "@/components/blocks/landing-content";
import { getModelContent } from "@/lib/model-content";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { ModelHero } from "@/components/blocks/model-hero";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Wrench } from "lucide-react";

export const revalidate = 3600;

type ModelPageProps = {
  params: Promise<{ modelSlug: string }>;
};

async function loadModel(modelSlug: string) {
  try {
    return await getModelBySlug(modelSlug);
  } catch {
    return null; // DB unavailable
  }
}

export async function generateStaticParams() {
  try {
    const models = await getModels();
    return models.map((m: { slug: string }) => ({ modelSlug: m.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ModelPageProps): Promise<Metadata> {
  const { modelSlug } = await params;
  const model = await loadModel(modelSlug);
  if (!model) notFound();

  const years = formatYearRange(model.yearFrom, model.yearTo);
  const title = model.seoTitle
    ? cleanTitle(model.seoTitle)
    : `Тюнинг и запчасти для ${model.displayName}${years ? ` ${years}` : ""} — купить в Казахстане`;
  const description =
    model.seoDescription ??
    `Запчасти и тюнинг для ${model.displayName}: лифт-киты и амортизаторы, LED-свет, защита и аксессуары от FOX, King Shocks, ICON, Baja Designs. Доставка из США по Казахстану, подбор по VIN.`;
  const url = absoluteUrl(`/${model.slug}`);

  // A model without products and without landing copy is a thin page —
  // keep it out of the index; with copy it is a "подбор под заказ" landing
  let hasProducts = true;
  try {
    hasProducts = (await getModelCategories(modelSlug)).length > 0;
  } catch {
    // DB unavailable — assume indexable
  }
  const indexable = hasProducts || !!getModelContent(model.slug);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "ru_KZ",
      images: [{ url: absoluteUrl(`/images/models/${model.slug}.webp`) }],
    },
  };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const { modelSlug } = await params;

  const model = await loadModel(modelSlug);
  if (!model) notFound();

  let categories: Awaited<ReturnType<typeof getModelCategories>> = [];
  let modelWithProducts: Awaited<ReturnType<typeof getModelWithProducts>> = null;
  try {
    [categories, modelWithProducts] = await Promise.all([
      getModelCategories(modelSlug),
      getModelWithProducts(modelSlug),
    ]);
  } catch {
    // DB unavailable
  }

  const products = modelWithProducts?.products ?? [];
  const totalProducts = modelWithProducts?.total ?? 0;
  const firstCategorySlug = categories[0]?.slug;
  // Landing copy ships with the code (lib/model-content.ts); an admin-written
  // longDescription still wins for the lead paragraph
  const content = getModelContent(model.slug);
  const intro = model.longDescription ?? content?.intro[0] ?? model.shortDescription;

  return (
    <>
      <JsonLd
        data={createBreadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: model.displayName, path: `/${model.slug}` },
        ])}
      />

      {/* Hero */}
      <ModelHero
        displayName={model.displayName}
        brandName={model.brand.name}
        yearFrom={model.yearFrom}
        yearTo={model.yearTo}
        firstCategorySlug={firstCategorySlug}
        modelSlug={model.slug}
      />

      {/* Intro text — unique copy for the model landing page */}
      {intro && (
        <section className="border-b border-border py-8 md:py-10">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
              {intro}
              {totalProducts > 0 && (
                <>
                  {" "}В каталоге {totalProducts} {totalProducts === 1 ? "товар" : totalProducts < 5 ? "товара" : "товаров"} для {model.displayName}: подбираем по году выпуска и комплектации, доставляем из США по Казахстану.
                </>
              )}
            </p>
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section id="categories" className="bg-muted/50 py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              Категории для {model.displayName}
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat: typeof categories[number]) => (
                <Link
                  key={cat.slug}
                  href={`/${model.slug}/${cat.slug}`}
                  className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-accent hover:shadow-md"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Wrench className="size-6" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{cat.name}</h3>
                  {cat.subcategories.length > 0 && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {cat.subcategories.map((s: { name: string }) => s.name).join(", ")}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured products */}
      {products.length > 0 && (
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                Товары для {model.displayName}
              </h2>
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/catalog?model=${model.slug}`} />}
              >
                Все {totalProducts}
              </Button>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {content && (
        <LandingContent
          title={`Тюнинг ${model.displayName}: что ставят чаще всего`}
          paragraphs={content.intro.slice(1)}
          itemsTitle="Популярные доработки"
          items={content.upgrades}
          faq={content.faq}
        />
      )}

      {/* CTA */}
      <section className="bg-muted/50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-6">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Не нашли нужную деталь?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Напишите нам в WhatsApp — поможем подобрать запчасти для вашего{" "}
            {model.displayName}
          </p>
          <div className="mt-6">
            <Button
              size="lg"
              className="gap-2"
              render={
                <a
                  href={getWhatsAppUrl(
                    `Здравствуйте! Ищу запчасти для ${model.displayName}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 0 0 .611.611l4.458-1.495A11.952 11.952 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.387 0-4.592-.838-6.313-2.236l-.44-.367-3.06 1.025 1.025-3.06-.367-.44A9.955 9.955 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                </svg>
                Написать в WhatsApp
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
