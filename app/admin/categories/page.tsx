import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Plus } from "lucide-react";
import { CategoryDeleteButton } from "./category-actions";

async function getCategories() {
  try {
    return await prisma.category.findMany({
      include: { _count: { select: { subcategories: true } } },
      orderBy: { name: "asc" },
    });
  } catch {
    return null;
  }
}

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Категории</h1>
        <Link href="/admin/categories/new">
          <Button>
            <Plus className="size-4" />
            Добавить
          </Button>
        </Link>
      </div>

      {!categories && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить категории.
        </div>
      )}

      {categories && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Название</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Подкатегории</th>
                <th className="px-4 py-3">Опубликована</th>
                <th className="px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat: typeof categories[number]) => (
                <tr key={cat.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{cat.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{cat.slug}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">
                      {cat._count.subcategories}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {cat.isPublished ? (
                      <span className="text-primary">Да</span>
                    ) : (
                      <span className="text-muted-foreground">Нет</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/categories/${cat.id}/edit`}>
                        <Button variant="ghost" size="icon-sm">
                          <Pencil className="size-3.5" />
                        </Button>
                      </Link>
                      <CategoryDeleteButton categoryId={cat.id} />
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    Категории не найдены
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
