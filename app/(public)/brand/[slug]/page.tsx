import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { absoluteUrl, DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { getProductBrandBySlug, getProductBrands } from "@/server/queries/brands";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { YouTubeFacade } from "@/components/blocks/youtube-facade";
import { getBrandVideo, getBrandLogo, getBrandCopy } from "@/lib/brand-content";
import { LandingContent } from "@/components/blocks/landing-content";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

export const revalidate = 3600;

type BrandPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const brands = await getProductBrands();
    return brands.map((b) => ({ slug: b.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  let brand: Awaited<ReturnType<typeof getProductBrandBySlug>> = null;
  try {
    brand = await getProductBrandBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!brand) notFound();
  const title = `${brand.name} в Казахстане — купить оригинал с доставкой из США`;
  const description = brand.description
    ? `${brand.description}. ${brand.products.length} товаров ${brand.name} в каталоге, подбор по модели и доставка по Казахстану.`
    : `Каталог ${brand.name}: ${brand.products.length} товаров. Оригинальная продукция из США с доставкой по Казахстану, подбор под ваш автомобиль.`;
  const url = absoluteUrl(`/brand/${brand.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: brand.products.length === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: "website", locale: "ru_KZ", images: [DEFAULT_OG_IMAGE] },
  };
}

const PLURAL = (n: number) =>
  n === 1 ? "товар" : n < 5 ? "товара" : "товаров";

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;

  let brand: Awaited<ReturnType<typeof getProductBrandBySlug>> = null;
  try {
    brand = await getProductBrandBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!brand) notFound();

  const logo = getBrandLogo(slug);
  const video = getBrandVideo(slug);
  const copy = getBrandCopy(slug);

  // Group products by category, preserving insertion order
  const groups = new Map<string, { name: string; products: typeof brand.products }>();
  for (const p of brand.products) {
    const key = p.category.slug;
    const g = groups.get(key) ?? { name: p.category.name, products: [] };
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
            items={[{ label: "Бренды" }, { label: brand.name }]}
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
            {brand.description && (
              <p className="mt-2 max-w-2xl text-muted-foreground md:text-lg">
                {brand.description}
              </p>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {brand.products.length} {PLURAL(brand.products.length)} в каталоге
            </p>
          </div>
        </div>
      </section>

      {/* Video */}
      {video && (
        <section className="py-10 md:py-14">
          <div className="mx-auto max-w-4xl px-4 md:px-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
              <YouTubeFacade videoId={video} title={`${brand.name} — видео`} />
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
                    Все {group.products.length}
                  </Button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.products.slice(0, 8).map((product) => (
                    <ProductCard key={product.slug} product={product} />
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 text-center text-muted-foreground md:px-6">
            Товары этого бренда скоро появятся в каталоге.
          </div>
        </section>
      )}

      {copy && (
        <LandingContent
          title={`О бренде ${brand.name}`}
          paragraphs={copy.about}
          itemsTitle="Линейки в каталоге"
          items={copy.lines.map((l) => ({ title: l.name, text: l.text }))}
        />
      )}
    </>
  );
}
