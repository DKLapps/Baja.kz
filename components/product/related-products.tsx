import { getRelatedProducts } from "@/server/queries/products";
import { ProductCard } from "@/components/product/product-card";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type RelatedProductsProps = {
  productId: string;
  categoryId: string;
  locale: Locale;
};

export async function RelatedProducts({
  productId,
  categoryId,
  locale,
}: RelatedProductsProps) {
  let products: Awaited<ReturnType<typeof getRelatedProducts>> = [];
  try {
    products = await getRelatedProducts(productId, categoryId);
  } catch {
    // DB unavailable
  }

  if (products.length === 0) return null;

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          {getDictionary(locale).product.related}
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {products.map((product: typeof products[number]) => (
            <ProductCard key={product.slug} product={product} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}
