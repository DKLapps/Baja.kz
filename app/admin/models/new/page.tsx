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
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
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
