import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

type Params = Promise<{ id: string }>;

async function getProduct(id: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        compatibilities: true,
        attributes: { orderBy: { sortOrder: "asc" } },
      },
    });
    return product;
  } catch {
    return null;
  }
}

async function getFormData() {
  try {
    const [categories, subcategories, productBrands, brands, models, generations] =
      await Promise.all([
        prisma.category.findMany({ orderBy: { name: "asc" } }),
        prisma.subcategory.findMany({ orderBy: { name: "asc" } }),
        prisma.productBrand.findMany({ orderBy: { name: "asc" } }),
        prisma.brand.findMany({ orderBy: { name: "asc" } }),
        prisma.model.findMany({ orderBy: { name: "asc" } }),
        prisma.generation.findMany({ orderBy: { name: "asc" } }),
      ]);
    return { categories, subcategories, productBrands, brands, models, generations };
  } catch {
    return null;
  }
}

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const [product, formData] = await Promise.all([
    getProduct(id),
    getFormData(),
  ]);

  if (!product) notFound();
  if (!formData) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
        Не удалось загрузить данные для формы.
      </div>
    );
  }

  const productData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    productBrandId: product.productBrandId,
    categoryId: product.categoryId,
    subcategoryId: product.subcategoryId,
    shortDescription: product.shortDescription,
    description: product.description,
    priceType: product.priceType,
    price: product.price ? String(product.price) : null,
    currency: product.currency,
    status: product.status,
    isPublished: product.isPublished,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    images: product.images.map((img: typeof product.images[number]) => ({
      url: img.url,
      alt: img.alt || "",
      isPrimary: img.isPrimary,
      sortOrder: img.sortOrder,
    })),
    compatibilities: product.compatibilities.map((c: typeof product.compatibilities[number]) => ({
      brandId: c.brandId,
      modelId: c.modelId,
      generationId: c.generationId || "",
      yearFrom: c.yearFrom ? String(c.yearFrom) : "",
      yearTo: c.yearTo ? String(c.yearTo) : "",
      compatibilityNotes: c.compatibilityNotes || "",
    })),
    attributes: product.attributes.map((a: typeof product.attributes[number]) => ({
      name: a.name,
      value: a.value,
      sortOrder: a.sortOrder,
    })),
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">
        Редактировать: {product.name}
      </h1>
      <ProductForm
        product={productData}
        categories={formData.categories}
        subcategories={formData.subcategories}
        productBrands={formData.productBrands}
        brands={formData.brands}
        models={formData.models}
        generations={formData.generations}
      />
    </div>
  );
}
