import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "../../category-form";

type Params = Promise<{ id: string }>;

async function getCategory(id: string) {
  try {
    return await prisma.category.findUnique({
      where: { id },
      include: { subcategories: { orderBy: { name: "asc" } } },
    });
  } catch {
    return null;
  }
}

export default async function EditCategoryPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const category = await getCategory(id);
  if (!category) notFound();

  const data = {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    icon: category.icon,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    isPublished: category.isPublished,
    subcategories: category.subcategories.map((s: typeof category.subcategories[number]) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description || "",
      isPublished: s.isPublished,
    })),
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">
        Редактировать: {category.name}
      </h1>
      <CategoryForm category={data} />
    </div>
  );
}
