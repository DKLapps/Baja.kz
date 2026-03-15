import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModelForm } from "../../model-form";

type Params = Promise<{ id: string }>;

async function getModel(id: string) {
  try {
    return await prisma.model.findUnique({
      where: { id },
      include: { generations: { orderBy: { name: "asc" } } },
    });
  } catch {
    return null;
  }
}

async function getBrands() {
  try {
    return await prisma.brand.findMany({ orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export default async function EditModelPage({ params }: { params: Params }) {
  const { id } = await params;
  const [model, brands] = await Promise.all([getModel(id), getBrands()]);

  if (!model) notFound();

  const data = {
    id: model.id,
    name: model.name,
    slug: model.slug,
    displayName: model.displayName,
    brandId: model.brandId,
    yearFrom: model.yearFrom,
    yearTo: model.yearTo,
    shortDescription: model.shortDescription,
    longDescription: model.longDescription,
    heroImage: model.heroImage,
    seoTitle: model.seoTitle,
    seoDescription: model.seoDescription,
    isPublished: model.isPublished,
    generations: model.generations.map((g: typeof model.generations[number]) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      yearFrom: g.yearFrom != null ? String(g.yearFrom) : "",
      yearTo: g.yearTo != null ? String(g.yearTo) : "",
      notes: g.notes || "",
      isPublished: g.isPublished,
    })),
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">
        Редактировать: {model.displayName}
      </h1>
      <ModelForm model={data} brands={brands} />
    </div>
  );
}
