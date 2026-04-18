"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { ImageThumbnail } from "@/components/admin/image-thumbnail";
import { createModel, updateModel } from "@/server/actions/admin/models";

type GenerationItem = {
  id?: string;
  name: string;
  slug: string;
  yearFrom: string;
  yearTo: string;
  notes: string;
  isPublished: boolean;
};

type BrandOption = { id: string; name: string };

type ModelData = {
  id: string;
  name: string;
  slug: string;
  displayName: string;
  brandId: string;
  yearFrom: number | null;
  yearTo: number | null;
  shortDescription: string | null;
  longDescription: string | null;
  heroImage: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  generations: GenerationItem[];
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function ModelForm({
  model,
  brands,
}: {
  model?: ModelData;
  brands: BrandOption[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(model?.name || "");
  const [slug, setSlug] = useState(model?.slug || "");
  const [displayName, setDisplayName] = useState(model?.displayName || "");
  const [brandId, setBrandId] = useState(model?.brandId || "");
  const [yearFrom, setYearFrom] = useState(
    model?.yearFrom != null ? String(model.yearFrom) : ""
  );
  const [yearTo, setYearTo] = useState(
    model?.yearTo != null ? String(model.yearTo) : ""
  );
  const [shortDescription, setShortDescription] = useState(
    model?.shortDescription || ""
  );
  const [longDescription, setLongDescription] = useState(
    model?.longDescription || ""
  );
  const [heroImage, setHeroImage] = useState(model?.heroImage || "");
  const [seoTitle, setSeoTitle] = useState(model?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    model?.seoDescription || ""
  );
  const [isPublished, setIsPublished] = useState(model?.isPublished ?? false);
  const [generations, setGenerations] = useState<GenerationItem[]>(
    model?.generations || []
  );

  function handleNameChange(value: string) {
    setName(value);
    if (!model) {
      setSlug(slugify(value));
      setDisplayName(value);
    }
  }

  function addGeneration() {
    setGenerations([
      ...generations,
      { name: "", slug: "", yearFrom: "", yearTo: "", notes: "", isPublished: true },
    ]);
  }

  function updateGeneration(
    index: number,
    field: keyof GenerationItem,
    value: string | boolean
  ) {
    setGenerations(
      generations.map((g, i) =>
        i === index
          ? {
              ...g,
              [field]: value,
              ...(field === "name" && !g.id
                ? { slug: slugify(value as string) }
                : {}),
            }
          : g
      )
    );
  }

  function removeGeneration(index: number) {
    setGenerations(generations.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = {
      name,
      slug,
      displayName,
      brandId,
      yearFrom,
      yearTo,
      shortDescription,
      longDescription,
      heroImage,
      seoTitle,
      seoDescription,
      isPublished,
      generations,
    };

    const result = model
      ? await updateModel(model.id, formData)
      : await createModel(formData);

    if (result && "error" in result && result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/models");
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="displayName">Отображаемое имя *</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brandId">Марка *</Label>
              <select
                id="brandId"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                required
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">— Выберите —</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="yearFrom">Год от</Label>
              <Input
                id="yearFrom"
                type="number"
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yearTo">Год до</Label>
              <Input
                id="yearTo"
                type="number"
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="shortDescription">Краткое описание</Label>
            <Textarea
              id="shortDescription"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="longDescription">Полное описание</Label>
            <Textarea
              id="longDescription"
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="heroImage">URL hero-изображения</Label>
            <div className="flex items-center gap-2">
              <ImageThumbnail src={heroImage} alt="Hero" />
              <Input
                id="heroImage"
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                className="flex-1"
              />
            </div>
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

      {/* Generations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Поколения</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addGeneration}
          >
            <Plus className="size-4" />
            Добавить
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {generations.length === 0 && (
            <p className="text-sm text-muted-foreground">Нет поколений</p>
          )}
          {generations.map((gen, i) => (
            <div key={i} className="rounded-md border p-3 space-y-2">
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
                <Input
                  value={gen.name}
                  onChange={(e) =>
                    updateGeneration(i, "name", e.target.value)
                  }
                  placeholder="Название"
                />
                <Input
                  value={gen.slug}
                  onChange={(e) =>
                    updateGeneration(i, "slug", e.target.value)
                  }
                  placeholder="Slug"
                />
                <Input
                  type="number"
                  value={gen.yearFrom}
                  onChange={(e) =>
                    updateGeneration(i, "yearFrom", e.target.value)
                  }
                  placeholder="Год от"
                />
                <Input
                  type="number"
                  value={gen.yearTo}
                  onChange={(e) =>
                    updateGeneration(i, "yearTo", e.target.value)
                  }
                  placeholder="Год до"
                />
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={gen.notes}
                  onChange={(e) =>
                    updateGeneration(i, "notes", e.target.value)
                  }
                  placeholder="Примечания"
                  className="flex-1"
                />
                <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={gen.isPublished}
                    onChange={(e) =>
                      updateGeneration(i, "isPublished", e.target.checked)
                    }
                  />
                  Опубл.
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeGeneration(i)}
                >
                  <Trash2 className="size-3.5 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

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
          {loading ? "Сохранение..." : model ? "Сохранить" : "Создать"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/models")}
          className="flex-1 sm:flex-initial"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
