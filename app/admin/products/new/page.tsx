import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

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

export default async function NewProductPage() {
  const data = await getFormData();

  if (!data) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
        Не удалось загрузить данные для формы. Проверьте подключение к БД.
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Новый товар</h1>
      <ProductForm
        categories={data.categories}
        subcategories={data.subcategories}
        productBrands={data.productBrands}
        brands={data.brands}
        models={data.models}
        generations={data.generations}
      />
    </div>
  );
}
