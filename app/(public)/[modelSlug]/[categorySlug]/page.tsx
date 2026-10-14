import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/lib/metadata";
import { formatYearRange } from "@/lib/product-text";
import { getModels, getModelBySlug, getModelCategories } from "@/server/queries/models";
import { getCategoryForModel } from "@/server/queries/categories";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const revalidate = 3600;

type ModelCategoryPageProps = {
  params: Promise<{ modelSlug: string; categorySlug: string }>;
};

async function loadPage(modelSlug: string, categorySlug: string) {
  try {
    const [model, result] = await Promise.all([
      getModelBySlug(modelSlug),
      getCategoryForModel(modelSlug, categorySlug),
    ]);
    // A combination without products is not a page (avoid thin/soft-404s)
    if (!model || !result || result.products.length === 0) return null;
    return { model, ...result };
  } catch {
    return null; // DB unavailable
  }
}

export async function generateStaticParams() {
  try {
    const models = await getModels();
    const params: { modelSlug: string; categorySlug: string }[] = [];

    for (const model of models) {
      const categories = await getModelCategories(model.slug);
      for (const cat of categories) {
        params.push({ modelSlug: model.slug, categorySlug: cat.slug });
      }
    }

    return params;
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ModelCategoryPageProps): Promise<Metadata> {
  const { modelSlug, categorySlug } = await params;
  const data = await loadPage(modelSlug, categorySlug);
  if (!data) notFound();
  const { model, category, products } = data;

  const years = formatYearRange(model.yearFrom, model.yearTo);
  const title = `${category.name} для ${model.displayName}${years ? ` ${years}` : ""} — купить в Казахстане`;
  const brands = [...new Set(products.map((p) => p.productBrand?.name).filter(Boolean))].slice(0, 4);
  const description = `${category.name} для ${model.displayName}: ${products.length} ${products.length === 1 ? "товар" : products.length < 5 ? "товара" : "товаров"}${brands.length ? ` от ${brands.join(", ")}` : ""}. Доставка из США по Казахстану, подбор по VIN в WhatsApp.`;
  const url = absoluteUrl(`/${model.slug}/${category.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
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

export default async function ModelCategoryPage({
  params,
}: ModelCategoryPageProps) {
  const { modelSlug, categorySlug } = await params;

  const data = await loadPage(modelSlug, categorySlug);
  if (!data) notFound();
  const { model, category, products } = data;
  const rawProducts = products;

  // Get subcategories that have products
  type SubcategoryType = NonNullable<typeof rawProducts[number]["subcategory"]>;
  const subcatMap = new Map<string, SubcategoryType>();
  for (const p of rawProducts) {
    if (p.subcategory) {
      subcatMap.set(p.subcategory.slug, p.subcategory);
    }
  }
  const subcategories = Array.from(subcatMap.values());

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Breadcrumbs — hidden on mobile, header back button handles navigation */}
        <Breadcrumbs
          currentPath={`/${model.slug}/${category.slug}`}
          items={[
            { label: model.displayName, href: `/${model.slug}` },
            { label: category.name },
          ]}
        />

        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          {category.name} для {model.displayName}
        </h1>

        {model.yearFrom && (
          <p className="mt-1 text-sm text-muted-foreground">
            {model.yearFrom}
            {model.yearTo ? `–${model.yearTo}` : "+"} год
          </p>
        )}

        {/* Subcategory chips */}
        {subcategories.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge
              variant="default"
              className="cursor-default"
            >
              Все
            </Badge>
            {subcategories.map((sub: typeof subcategories[number]) => (
              <Badge
                key={sub.slug}
                variant="outline"
                className="cursor-default"
              >
                {sub.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Products */}
        <div className="mt-8">
          <ProductGrid
            products={products}
            page={1}
            totalPages={1}
          />
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-xl bg-muted/50 p-8 text-center md:p-12">
          <h2 className="text-xl font-bold md:text-2xl">
            Не нашли нужную деталь?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Напишите нам в WhatsApp — поможем подобрать {category.name.toLowerCase()} для вашего{" "}
            {model.displayName}
          </p>
          <div className="mt-6">
            <Button
              size="lg"
              className="gap-2"
              render={
                <a
                  href={getWhatsAppUrl(
                    `Здравствуйте! Ищу ${category.name.toLowerCase()} для ${model.displayName}`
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
      </div>
    </section>
  );
}
