import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Pencil, Plus } from "lucide-react";
import { ModelDeleteButton } from "./model-actions";

async function getModels() {
  try {
    return await prisma.model.findMany({
      include: { brand: { select: { name: true } } },
      orderBy: { name: "asc" },
    });
  } catch {
    return null;
  }
}

export default async function AdminModelsPage() {
  const models = await getModels();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Модели</h1>
        <Link href="/admin/models/new">
          <Button>
            <Plus className="size-4" />
            Добавить
          </Button>
        </Link>
      </div>

      {!models && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить модели.
        </div>
      )}

      {models && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Название</th>
                <th className="px-4 py-3">Марка</th>
                <th className="px-4 py-3">Годы</th>
                <th className="px-4 py-3">Опубликована</th>
                <th className="px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {models.map((model: typeof models[number]) => (
                <tr key={model.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{model.displayName}</td>
                  <td className="px-4 py-3">{model.brand.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {model.yearFrom || "—"} — {model.yearTo || "н.в."}
                  </td>
                  <td className="px-4 py-3">
                    {model.isPublished ? (
                      <span className="text-primary">Да</span>
                    ) : (
                      <span className="text-muted-foreground">Нет</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/models/${model.id}/edit`}>
                        <Button variant="ghost" size="icon-sm">
                          <Pencil className="size-3.5" />
                        </Button>
                      </Link>
                      <ModelDeleteButton modelId={model.id} />
                    </div>
                  </td>
                </tr>
              ))}
              {models.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    Модели не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
