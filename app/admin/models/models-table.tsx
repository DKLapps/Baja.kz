"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { ModelDeleteButton } from "./model-actions";
import { SortableHeader } from "@/components/admin/sortable-header";
import { ImageThumbnail } from "@/components/admin/image-thumbnail";

type ModelRow = {
  id: string;
  displayName: string;
  heroImage: string | null;
  yearFrom: number | null;
  yearTo: number | null;
  isPublished: boolean;
  brand: { name: string };
};

const INTERACTIVE = "button, a, input, select, label";

export function ModelsTable({ models }: { models: ModelRow[] }) {
  const router = useRouter();

  function openEdit(e: React.MouseEvent<HTMLElement>, id: string) {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE)) return;
    router.push(`/admin/models/${id}/edit`);
  }

  const yearsLabel = (m: ModelRow) =>
    `${m.yearFrom || "—"} — ${m.yearTo || "н.в."}`;

  return (
    <>
      {/* Mobile — cards */}
      <div className="md:hidden space-y-2">
        {models.length === 0 && (
          <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Модели не найдены
          </div>
        )}
        {models.map((model) => (
          <div
            key={model.id}
            onClick={(e) => openEdit(e, model.id)}
            className="flex gap-3 rounded-lg border bg-card p-3 cursor-pointer active:bg-muted/60 transition-colors"
          >
            <ImageThumbnail
              src={model.heroImage}
              alt={model.displayName}
              size="md"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-medium leading-snug truncate">
                    {model.displayName}
                  </h3>
                  <div className="text-xs text-muted-foreground">
                    {model.brand.name}
                  </div>
                </div>
                <ModelDeleteButton modelId={model.id} />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>{yearsLabel(model)}</span>
                {!model.isPublished && <span>Черновик</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop — table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 w-14"></th>
              <th className="px-4 py-3">
                <SortableHeader field="displayName" label="Название" />
              </th>
              <th className="px-4 py-3 uppercase">Марка</th>
              <th className="px-4 py-3">
                <SortableHeader field="yearFrom" label="Годы" />
              </th>
              <th className="px-4 py-3 uppercase">Опубликована</th>
              <th className="px-4 py-3 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {models.map((model) => (
              <tr
                key={model.id}
                onClick={(e) => openEdit(e, model.id)}
                className="cursor-pointer hover:bg-muted/40"
              >
                <td className="px-4 py-2">
                  <ImageThumbnail
                    src={model.heroImage}
                    alt={model.displayName}
                  />
                </td>
                <td className="px-4 py-3 font-medium">{model.displayName}</td>
                <td className="px-4 py-3">{model.brand.name}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {yearsLabel(model)}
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
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Модели не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
