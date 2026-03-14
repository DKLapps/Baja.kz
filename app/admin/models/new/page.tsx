import { prisma } from "@/lib/prisma";
import { ModelForm } from "../model-form";

async function getBrands() {
  try {
    return await prisma.brand.findMany({ orderBy: { name: "asc" } });
  } catch {
    return null;
  }
}

export default async function NewModelPage() {
  const brands = await getBrands();

  if (!brands) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
        Не удалось загрузить данные.
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Новая модель</h1>
      <ModelForm brands={brands} />
    </div>
  );
}
