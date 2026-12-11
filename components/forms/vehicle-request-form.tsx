"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  vehicleRequestSchema,
  type VehicleRequest,
} from "@/lib/validations/inquiry";
import { submitVehicleRequest } from "@/server/actions/inquiry";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { InquirySuccess } from "./inquiry-success";
import { useI18n } from "@/components/i18n/locale-provider";

interface Brand {
  id: string;
  name: string;
  models: { id: string; name: string }[];
}

interface Category {
  id: string;
  name: string;
}

interface VehicleRequestFormProps {
  brands: Brand[];
  categories: Category[];
}

export function VehicleRequestForm({
  brands,
  categories,
}: VehicleRequestFormProps) {
  const { t: dict } = useI18n();
  const t = dict.form;
  const [submitted, setSubmitted] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VehicleRequest>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(vehicleRequestSchema) as any,
  });

  const selectedBrand = brands.find((b: Brand) => b.id === selectedBrandId);
  const filteredModels = selectedBrand?.models ?? [];

  async function onSubmit(data: VehicleRequest) {
    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("phone", data.phone);
    if (data.brandId) formData.set("brandId", data.brandId);
    if (data.modelId) formData.set("modelId", data.modelId);
    if (data.year) formData.set("year", String(data.year));
    if (data.categoryId) formData.set("categoryId", data.categoryId);
    if (data.comment) formData.set("comment", data.comment);

    const result = await submitVehicleRequest(formData);

    if (result.success) {
      setSubmitted(true);
      return;
    }

    if (result.errors) {
      for (const [field, messages] of Object.entries(result.errors)) {
        if (messages?.[0]) {
          setError(field as keyof VehicleRequest, { message: messages[0] });
        }
      }
    }
  }

  if (submitted) {
    return (
      <InquirySuccess
        onReset={() => {
          reset();
          setSelectedBrandId("");
          setSubmitted(false);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="vr-name">{t.name}</Label>
          <Input
            id="vr-name"
            placeholder={t.namePlaceholder}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="vr-phone">{t.phone}</Label>
          <Input
            id="vr-phone"
            type="tel"
            placeholder="+7 (___) ___-__-__"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="vr-brand">{dict.product.make}</Label>
          <select
            id="vr-brand"
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...register("brandId", {
              onChange: (e) => setSelectedBrandId(e.target.value),
            })}
          >
            <option value="">{t.chooseMake}</option>
            {brands.map((brand: Brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="vr-model">{dict.product.model}</Label>
          <select
            id="vr-model"
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            disabled={!selectedBrandId}
            {...register("modelId")}
          >
            <option value="">{t.chooseModel}</option>
            {filteredModels.map((model: { id: string; name: string }) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="vr-year">{t.year}</Label>
          <Input
            id="vr-year"
            type="number"
            min={1990}
            max={2027}
            placeholder="2020"
            {...register("year")}
          />
          {errors.year && (
            <p className="text-sm text-destructive">{errors.year.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="vr-category">{dict.catalog.category}</Label>
          <select
            id="vr-category"
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...register("categoryId")}
          >
            <option value="">{t.chooseCategory}</option>
            {categories.map((cat: Category) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="vr-comment">{t.comment}</Label>
        <Textarea
          id="vr-comment"
          placeholder={t.messagePlaceholder}
          {...register("comment")}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
      >
        {isSubmitting ? t.sending : t.submit}
      </Button>
    </form>
  );
}
