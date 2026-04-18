"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import {
  createCategory,
  updateCategory,
} from "@/server/actions/admin/categories";

type SubcategoryItem = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  isPublished: boolean;
};

type CategoryData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  subcategories: SubcategoryItem[];
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function CategoryForm({ category }: { category?: CategoryData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [description, setDescription] = useState(category?.description || "");
  const [icon, setIcon] = useState(category?.icon || "");
  const [seoTitle, setSeoTitle] = useState(category?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    category?.seoDescription || ""
  );
  const [isPublished, setIsPublished] = useState(
    category?.isPublished ?? false
  );
  const [subcategories, setSubcategories] = useState<SubcategoryItem[]>(
    category?.subcategories || []
  );

  function handleNameChange(value: string) {
    setName(value);
    if (!category) setSlug(slugify(value));
  }

  function addSubcategory() {
    setSubcategories([
      ...subcategories,
      { name: "", slug: "", description: "", isPublished: true },
    ]);
  }

  function updateSubcategory(
    index: number,
    field: keyof SubcategoryItem,
    value: string | boolean
  ) {
    setSubcategories(
      subcategories.map((s, i) =>
        i === index
          ? {
              ...s,
              [field]: value,
              ...(field === "name" && !s.id
                ? { slug: slugify(value as string) }
                : {}),
            }
          : s
      )
    );
  }

  function removeSubcategory(index: number) {
    setSubcategories(subcategories.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = {
      name,
      slug,
      description,
      icon,
      seoTitle,
      seoDescription,
      isPublished,
      subcategories,
    };

    const result = category
      ? await updateCategory(category.id, formData)
      : await createCategory(formData);

    if (result && "error" in result && result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/categories");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Основная информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Название *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="icon">Иконка (имя)</Label>
            <Input
              id="icon"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="Например: Shield"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Опубликована
          </label>
        </CardContent>
      </Card>

      {/* Subcategories */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Подкатегории{" "}
            <span className="text-muted-foreground text-sm font-normal">
              ({subcategories.length})
            </span>
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSubcategory}
          >
            <Plus className="size-4" />
            Добавить
          </Button>
        </div>

        {subcategories.length === 0 && (
          <Card>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Нет подкатегорий
            </CardContent>
          </Card>
        )}

        {subcategories.map((sub, i) => (
          <Card key={sub.id ?? `new-${i}`}>
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
              <CardTitle className="text-base font-medium text-muted-foreground">
                {sub.name || "Новая подкатегория"}
              </CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeSubcategory(i)}
                aria-label="Удалить подкатегорию"
              >
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`sub-name-${i}`}>Название</Label>
                  <Input
                    id={`sub-name-${i}`}
                    value={sub.name}
                    onChange={(e) =>
                      updateSubcategory(i, "name", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`sub-slug-${i}`}>Slug</Label>
                  <Input
                    id={`sub-slug-${i}`}
                    value={sub.slug}
                    onChange={(e) =>
                      updateSubcategory(i, "slug", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`sub-desc-${i}`}>Описание</Label>
                <Input
                  id={`sub-desc-${i}`}
                  value={sub.description}
                  onChange={(e) =>
                    updateSubcategory(i, "description", e.target.value)
                  }
                  placeholder="Необязательно"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={sub.isPublished}
                  onChange={(e) =>
                    updateSubcategory(i, "isPublished", e.target.checked)
                  }
                  className="size-4 rounded border-input accent-primary"
                />
                Опубликована
              </label>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SEO */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">SEO</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="seoTitle">SEO заголовок</Label>
            <Input
              id="seoTitle"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="seoDescription">SEO описание</Label>
            <Textarea
              id="seoDescription"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 flex items-center gap-2 sm:gap-3 border-t border-border bg-background/95 px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button type="submit" disabled={loading} className="flex-1 sm:flex-initial">
          {loading
            ? "Сохранение..."
            : category
            ? "Сохранить"
            : "Создать"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/categories")}
          className="flex-1 sm:flex-initial"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
