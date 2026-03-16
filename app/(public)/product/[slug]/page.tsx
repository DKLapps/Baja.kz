import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/constants";
import { getProductBySlug } from "@/server/queries/products";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo } from "@/components/product/product-info";
import { CompatibilityTable } from "@/components/product/compatibility-table";
import { ProductAttributes } from "@/components/product/product-attributes";
import { RelatedProducts } from "@/components/product/related-products";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { StickyProductCta } from "@/components/product/sticky-product-cta";

export const revalidate = 3600;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  let product: Awaited<ReturnType<typeof getProductBySlug>> = null;
  try {
    product = await getProductBySlug(slug);
  } catch {
    // DB unavailable
  }
  if (!product) return { title: "Товар не найден" };

  return {
    title:
      product.seoTitle ??
      `${product.name} — купить ${product.category.name.toLowerCase()} | ${SITE_NAME}`,
    description:
      product.seoDescription ??
      product.shortDescription ??
      `${product.name} — ${product.category.name} для пикапов и внедорожников. Доставка из США.`,
    openGraph: {
      images: product.ogImage
        ? [product.ogImage]
        : product.images[0]
          ? [product.images[0].url]
          : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: Awaited<ReturnType<typeof getProductBySlug>> = null;
  try {
    product = await getProductBySlug(slug);
  } catch {
    // DB unavailable
  }

  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images[0]?.url,
    sku: product.sku,
    brand: product.productBrand
      ? { "@type": "Brand", name: product.productBrand.name }
      : undefined,
    offers: {
      "@type": "Offer",
      price: product.price?.toString(),
      priceCurrency: product.currency || "USD",
      availability:
        product.status === "in_stock"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
    },
  };

  const hasDescription = !!product.description;
  const hasAttributes = product.attributes.length > 0;
  const hasCompatibilities = product.compatibilities.length > 0;
  const hasShippingInfo =
    !!product.shippingNotes ||
    !!product.installationNotes ||
    !!product.warrantyNotes;

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb-like top area — hidden on mobile, back button handles navigation */}
      <div className="hidden bg-muted/30 md:block">
        <div className="mx-auto max-w-7xl px-4 py-3 text-xs text-muted-foreground md:px-6">
          <span>Каталог</span>
          <span className="mx-1.5">/</span>
          <span>{product.category.name}</span>
          {product.subcategory && (
            <>
              <span className="mx-1.5">/</span>
              <span>{product.subcategory.name}</span>
            </>
          )}
          <span className="mx-1.5">/</span>
          <span className="text-foreground">{product.name}</span>
        </div>
      </div>

      {/* Main: Gallery + Info */}
      <section className="py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            {/* Left: Gallery */}
            <ProductGallery images={product.images} productName={product.name} />

            {/* Right: Info */}
            <ProductInfo product={product} />
          </div>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl" />

      {/* Tabs: Description, Specs, Compatibility, Shipping */}
      <section className="py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <Tabs defaultValue="description">
            <TabsList className="mb-6 h-auto flex-wrap">
              <TabsTrigger value="description">Описание</TabsTrigger>
              {hasAttributes && (
                <TabsTrigger value="specs">Характеристики</TabsTrigger>
              )}
              {hasCompatibilities && (
                <TabsTrigger value="compatibility">Совместимость</TabsTrigger>
              )}
              {hasShippingInfo && (
                <TabsTrigger value="shipping">Доставка и гарантия</TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="description">
              {hasDescription ? (
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: product.description!.replace(/\n/g, "<br/>"),
                    }}
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {product.shortDescription || "Описание скоро будет добавлено."}
                </p>
              )}
            </TabsContent>

            {hasAttributes && (
              <TabsContent value="specs">
                <ProductAttributes attributes={product.attributes} />
              </TabsContent>
            )}

            {hasCompatibilities && (
              <TabsContent value="compatibility">
                <CompatibilityTable compatibilities={product.compatibilities} />
              </TabsContent>
            )}

            {hasShippingInfo && (
              <TabsContent value="shipping">
                <div className="flex flex-col gap-6 text-sm leading-relaxed">
                  {product.shippingNotes && (
                    <div>
                      <h3 className="mb-2 font-semibold">Доставка</h3>
                      <p className="text-muted-foreground">
                        {product.shippingNotes}
                      </p>
                    </div>
                  )}
                  {product.installationNotes && (
                    <div>
                      <h3 className="mb-2 font-semibold">Установка</h3>
                      <p className="text-muted-foreground">
                        {product.installationNotes}
                      </p>
                    </div>
                  )}
                  {product.warrantyNotes && (
                    <div>
                      <h3 className="mb-2 font-semibold">Гарантия</h3>
                      <p className="text-muted-foreground">
                        {product.warrantyNotes}
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </section>

      {/* Related products */}
      <div className="pb-20 md:pb-0">
        <Suspense fallback={null}>
          <RelatedProducts
            productId={product.id}
            categoryId={product.categoryId}
          />
        </Suspense>
      </div>

      {/* Sticky mobile CTA */}
      <StickyProductCta
        productName={product.name}
        price={product.price?.toString() ?? null}
        priceType={product.priceType}
        currency={product.currency}
      />
    </>
  );
}
