"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Pencil } from "lucide-react";
import { CategoryDeleteButton } from "./category-actions";
import { SortableHeader } from "@/components/admin/sortable-header";

type Subcategory = {
  id: string;
  name: string;
  slug: string;
  isPublished: boolean;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  isPublished: boolean;
  subcategories: Subcategory[];
};

const INTERACTIVE = "button, a, input, select, label";

export function CategoriesTable({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function openEdit(e: React.MouseEvent<HTMLElement>, id: string) {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE)) return;
    router.push(`/admin/categories/${id}/edit`);
  }

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      {/* Mobile — cards */}
      <div className="md:hidden space-y-2">
        {categories.length === 0 && (
          <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Категории не найдены
          </div>
        )}
        {categories.map((cat) => {
          const isOpen = expanded.has(cat.id);
          const hasSubs = cat.subcategories.length > 0;
          return (
            <div
              key={cat.id}
              className="rounded-lg border bg-card"
              onClick={(e) => openEdit(e, cat.id)}
            >
              <div className="flex items-start gap-3 p-3 cursor-pointer active:bg-muted/60 transition-colors">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium leading-snug">
                      {cat.name}
                    </h3>
                    {!cat.isPublished && (
                      <span className="text-[11px] text-muted-foreground">
                        Черновик
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {cat.slug}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasSubs) toggle(cat.id);
                    }}
                    disabled={!hasSubs}
                    aria-expanded={isOpen}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-md py-1 pr-1 -ml-0.5 text-xs text-muted-foreground disabled:opacity-60"
                  >
                    <Badge variant="secondary" className="text-[11px]">
                      {cat.subcategories.length}
                    </Badge>
                    подкатегор
                    {cat.subcategories.length === 1
                      ? "ия"
                      : cat.subcategories.length >= 2 &&
                        cat.subcategories.length <= 4
                      ? "ии"
                      : "ий"}
                    {hasSubs && (
                      <ChevronDown
                        className={`size-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </button>
                </div>
                <CategoryDeleteButton categoryId={cat.id} />
              </div>

              {isOpen && hasSubs && (
                <div className="border-t border-border bg-muted/20 p-3 space-y-1.5">
                  {cat.subcategories.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-2 rounded-md bg-background/60 px-2.5 py-1.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate">{sub.name}</div>
                        <div className="font-mono text-[10px] text-muted-foreground truncate">
                          {sub.slug}
                        </div>
                      </div>
                      {sub.isPublished ? (
                        <span className="text-primary text-[11px]">Да</span>
                      ) : (
                        <span className="text-muted-foreground text-[11px]">
                          Нет
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop — table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3">
                <SortableHeader field="name" label="Название" />
              </th>
              <th className="px-4 py-3">
                <SortableHeader field="slug" label="Slug" />
              </th>
              <th className="px-4 py-3 uppercase">Подкатегории</th>
              <th className="px-4 py-3 uppercase">Опубликована</th>
              <th className="px-4 py-3 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((cat) => {
              const isOpen = expanded.has(cat.id);
              const subCount = cat.subcategories.length;
              const hasSubs = subCount > 0;
              return (
                <Fragment key={cat.id}>
                  <tr
                    onClick={(e) => openEdit(e, cat.id)}
                    className="cursor-pointer hover:bg-muted/40"
                  >
                    <td className="px-4 py-3 font-medium">{cat.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => hasSubs && toggle(cat.id)}
                        disabled={!hasSubs}
                        aria-expanded={isOpen}
                        aria-controls={`subs-${cat.id}`}
                        className="inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 -mx-1 transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent"
                      >
                        <Badge variant="secondary">{subCount}</Badge>
                        {hasSubs && (
                          <ChevronDown
                            className={`size-3.5 text-muted-foreground transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        )}
                      </button>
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
                  {isOpen && hasSubs && (
                    <tr id={`subs-${cat.id}`} className="bg-muted/20">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="ml-4 rounded-md border border-border/60 bg-background/40">
                          <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase text-muted-foreground">
                              <tr className="border-b border-border/60">
                                <th className="px-3 py-2 font-medium">
                                  Название
                                </th>
                                <th className="px-3 py-2 font-medium">Slug</th>
                                <th className="px-3 py-2 font-medium">
                                  Опубликована
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                              {cat.subcategories.map((sub) => (
                                <tr key={sub.id}>
                                  <td className="px-3 py-2">{sub.name}</td>
                                  <td className="px-3 py-2 text-muted-foreground">
                                    {sub.slug}
                                  </td>
                                  <td className="px-3 py-2">
                                    {sub.isPublished ? (
                                      <span className="text-primary">Да</span>
                                    ) : (
                                      <span className="text-muted-foreground">
                                        Нет
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {categories.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Категории не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
