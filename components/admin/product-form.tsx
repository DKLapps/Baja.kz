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
import {
  createProduct,
  updateProduct,
} from "@/server/actions/admin/products";

type ImageItem = {
  url: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
};

type CompatibilityItem = {
  brandId: string;
  modelId: string;
  generationId: string;
  yearFrom: string;
  yearTo: string;
  compatibilityNotes: string;
};

type AttributeItem = {
  name: string;
  value: string;
  sortOrder: number;
};

type Category = { id: string; name: string };
type Subcategory = { id: string; name: string; categoryId: string };
type ProductBrand = { id: string; name: string };
type Brand = { id: string; name: string };
type Model = { id: string; name: string; brandId: string };
type Generation = { id: string; name: string; modelId: string };

type ProductData = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  productBrandId: string | null;
  categoryId: string;
  subcategoryId: string | null;
  shortDescription: string | null;
  description: string | null;
  priceType: string;
  price: number | string | null;
  currency: string | null;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  isNew: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  images: ImageItem[];
  compatibilities: CompatibilityItem[];
  attributes: AttributeItem[];
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function ProductForm({
  product,
  categories,
  subcategories,
  productBrands,
  brands,
  models,
  generations,
}: {
  product?: ProductData;
  categories: Category[];
  subcategories: Subcategory[];
  productBrands: ProductBrand[];
  brands: Brand[];
  models: Model[];
  generations: Generation[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Basic fields
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [sku, setSku] = useState(product?.sku || "");
  const [productBrandId, setProductBrandId] = useState(
    product?.productBrandId || ""
  );
  const [categoryId, setCategoryId] = useState(product?.categoryId || "");
  const [subcategoryId, setSubcategoryId] = useState(
    product?.subcategoryId || ""
  );

  // Content
  const [shortDescription, setShortDescription] = useState(
    product?.shortDescription || ""
  );
  const [description, setDescription] = useState(product?.description || "");

  // Pricing
  const [priceType, setPriceType] = useState(product?.priceType || "on_request");
  const [price, setPrice] = useState(
    product?.price != null ? String(product.price) : ""
  );
  const [currency, setCurrency] = useState(product?.currency || "USD");

  // Status
  const [status, setStatus] = useState(product?.status || "preorder");
  const [isPublished, setIsPublished] = useState(product?.isPublished ?? false);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(product?.isNew ?? false);

  // SEO
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    product?.seoDescription || ""
  );

  // Images
  const [images, setImages] = useState<ImageItem[]>(product?.images || []);
  const [newImageUrl, setNewImageUrl] = useState("");

  // Compatibilities
  const [compatibilities, setCompatibilities] = useState<CompatibilityItem[]>(
    product?.compatibilities || []
  );

  // Attributes
  const [attributes, setAttributes] = useState<AttributeItem[]>(
    product?.attributes || []
  );

  const filteredSubcategories = subcategories.filter(
    (s: Subcategory) => s.categoryId === categoryId
  );

  function handleNameChange(value: string) {
    setName(value);
    if (!product) {
      setSlug(slugify(value));
    }
  }

  function addImage() {
    if (!newImageUrl) return;
    setImages([
      ...images,
      {
        url: newImageUrl,
        alt: "",
        isPrimary: images.length === 0,
        sortOrder: images.length,
      },
    ]);
    setNewImageUrl("");
  }

  function removeImage(index: number) {
    const next = images.filter((_: ImageItem, i: number) => i !== index);
    if (next.length > 0 && !next.some((img: ImageItem) => img.isPrimary)) {
      next[0].isPrimary = true;
    }
    setImages(next);
  }

  function setPrimaryImage(index: number) {
    setImages(
      images.map((img: ImageItem, i: number) => ({ ...img, isPrimary: i === index }))
    );
  }

  function addCompatibility() {
    setCompatibilities([
      ...compatibilities,
      {
        brandId: "",
        modelId: "",
        generationId: "",
        yearFrom: "",
        yearTo: "",
        compatibilityNotes: "",
      },
    ]);
  }

  function updateCompatibility(
    index: number,
    field: keyof CompatibilityItem,
    value: string
  ) {
    setCompatibilities(
      compatibilities.map((c: CompatibilityItem, i: number) =>
        i === index ? { ...c, [field]: value } : c
      )
    );
  }

  function removeCompatibility(index: number) {
    setCompatibilities(compatibilities.filter((_: CompatibilityItem, i: number) => i !== index));
  }

  function addAttribute() {
    setAttributes([
      ...attributes,
      { name: "", value: "", sortOrder: attributes.length },
    ]);
  }

  function updateAttribute(
    index: number,
    field: "name" | "value",
    value: string
  ) {
    setAttributes(
      attributes.map((a: AttributeItem, i: number) => (i === index ? { ...a, [field]: value } : a))
    );
  }

  function removeAttribute(index: number) {
    setAttributes(attributes.filter((_: AttributeItem, i: number) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = {
      name,
      slug,
      sku,
      productBrandId,
      categoryId,
      subcategoryId,
      shortDescription,
      description,
      priceType,
      price,
      currency,
      status,
      isPublished,
      isFeatured,
      isNew,
      seoTitle,
      seoDescription,
      images,
      compatibilities,
      attributes,
    };

    const result = product
      ? await updateProduct(product.id, formData)
      : await createProduct(formData);

    if (result && "error" in result && result.error) {
      setError(result.error);
      setLoading(false);
    } else if (product) {
      // Update succeeded
      setLoading(false);
      router.refresh();
    }
    // For create, redirect happens server-side
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Basic Info */}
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
              <Label htmlFor="slug">URL-slug *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="sku">Артикул (SKU)</Label>
              <Input
                id="sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productBrandId">Бренд товара</Label>
              <select
                id="productBrandId"
                value={productBrandId}
                onChange={(e) => setProductBrandId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">— Не выбран —</option>
                {productBrands.map((b: ProductBrand) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="categoryId">Категория *</Label>
              <select
                id="categoryId"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setSubcategoryId("");
                }}
                required
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">— Выберите —</option>
                {categories.map((c: Category) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategoryId">Подкатегория</Label>
              <select
                id="subcategoryId"
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">— Не выбрана —</option>
                {filteredSubcategories.map((s: Subcategory) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Описание</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <Label htmlFor="description">Полное описание (Markdown)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
            />
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Цена</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="priceType">Тип цены</Label>
              <select
                id="priceType"
                value={priceType}
                onChange={(e) => setPriceType(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="on_request">По запросу</option>
                <option value="fixed">Фиксированная</option>
              </select>
            </div>
            {priceType === "fixed" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="price">Цена</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Валюта</Label>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="USD">USD</option>
                    <option value="KZT">KZT</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Изображения</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="URL изображения"
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={addImage}>
              <Plus className="size-4" />
              Добавить
            </Button>
          </div>
          {images.length > 0 && (
            <div className="space-y-2">
              {images.map((img: ImageItem, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-md border p-2 text-sm"
                >
                  <ImageThumbnail
                    images={images.map((im: ImageItem) => ({ url: im.url }))}
                    startIndex={i}
                  />
                  <span className="flex-1 truncate text-muted-foreground">
                    {img.url}
                  </span>
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="radio"
                      name="primaryImage"
                      checked={img.isPrimary}
                      onChange={() => setPrimaryImage(i)}
                    />
                    Главное
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeImage(i)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Compatibility */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Совместимость</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addCompatibility}>
            <Plus className="size-4" />
            Добавить
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {compatibilities.length === 0 && (
            <p className="text-sm text-muted-foreground">Нет записей о совместимости</p>
          )}
          {compatibilities.map((compat: CompatibilityItem, i: number) => {
            const filteredModels = models.filter(
              (m: Model) => m.brandId === compat.brandId
            );
            const filteredGenerations = generations.filter(
              (g: Generation) => g.modelId === compat.modelId
            );
            return (
              <div
                key={i}
                className="grid gap-2 rounded-md border p-3 grid-cols-2 sm:grid-cols-6"
              >
                <select
                  value={compat.brandId}
                  onChange={(e) =>
                    updateCompatibility(i, "brandId", e.target.value)
                  }
                  className="col-span-2 sm:col-span-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
                >
                  <option value="">Марка</option>
                  {brands.map((b: Brand) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={compat.modelId}
                  onChange={(e) =>
                    updateCompatibility(i, "modelId", e.target.value)
                  }
                  className="col-span-2 sm:col-span-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
                >
                  <option value="">Модель</option>
                  {filteredModels.map((m: Model) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  value={compat.generationId}
                  onChange={(e) =>
                    updateCompatibility(i, "generationId", e.target.value)
                  }
                  className="col-span-2 sm:col-span-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
                >
                  <option value="">Поколение</option>
                  {filteredGenerations.map((g: Generation) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={compat.yearFrom}
                  onChange={(e) =>
                    updateCompatibility(i, "yearFrom", e.target.value)
                  }
                  placeholder="Год от"
                  className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                />
                <input
                  type="number"
                  value={compat.yearTo}
                  onChange={(e) =>
                    updateCompatibility(i, "yearTo", e.target.value)
                  }
                  placeholder="Год до"
                  className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                />
                <div className="col-span-2 sm:col-span-1 flex items-center gap-1">
                  <input
                    type="text"
                    value={compat.compatibilityNotes}
                    onChange={(e) =>
                      updateCompatibility(
                        i,
                        "compatibilityNotes",
                        e.target.value
                      )
                    }
                    placeholder="Примечания"
                    className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeCompatibility(i)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Attributes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Характеристики</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addAttribute}>
            <Plus className="size-4" />
            Добавить
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {attributes.length === 0 && (
            <p className="text-sm text-muted-foreground">Нет характеристик</p>
          )}
          {attributes.map((attr: AttributeItem, i: number) => (
            <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <Input
                value={attr.name}
                onChange={(e) => updateAttribute(i, "name", e.target.value)}
                placeholder="Название"
                className="col-span-2 sm:col-span-1"
              />
              <Input
                value={attr.value}
                onChange={(e) => updateAttribute(i, "value", e.target.value)}
                placeholder="Значение"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeAttribute(i)}
              >
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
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

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Настройки</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Статус наличия</Label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex h-9 w-full max-w-xs rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="preorder">Предзаказ</option>
              <option value="in_stock">В наличии</option>
              <option value="out_of_stock">Нет в наличии</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="size-4 rounded border-input accent-primary"
              />
              Опубликован
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="size-4 rounded border-input accent-primary"
              />
              Рекомендуемый
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="size-4 rounded border-input accent-primary"
              />
              Новинка
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 flex items-center gap-2 sm:gap-3 border-t border-border bg-background/95 px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button type="submit" disabled={loading} className="flex-1 sm:flex-initial">
          {loading
            ? "Сохранение..."
            : product
            ? "Сохранить"
            : "Создать товар"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
          className="flex-1 sm:flex-initial"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
