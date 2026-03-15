import { getRelatedProducts } from "@/server/queries/products";
import { ProductCard } from "@/components/product/product-card";

type RelatedProductsProps = {
  productId: string;
  categoryId: string;
};

export async function RelatedProducts({
  productId,
  categoryId,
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
          Похожие товары
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product: typeof products[number]) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
