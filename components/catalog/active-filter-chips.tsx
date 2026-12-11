"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";
import { fmt } from "@/lib/i18n/format";


export type ActiveFilter = {
  /** URL param key the value lives in */
  type: "model" | "category" | "subcategory" | "brand" | "search";
  value: string;
  label: string;
};

export function ActiveFilterChips({ filters }: { filters: ActiveFilter[] }) {
  const router = useRouter();
  const { t, href } = useI18n();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  if (filters.length === 0) return null;

  const push = (params: URLSearchParams) => {
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.push(href(qs ? `/catalog?${qs}` : "/catalog")));
  };

  const remove = (type: ActiveFilter["type"], value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (type === "search") {
      params.delete("search");
    } else {
      const remaining = (params.get(type) ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((v) => v !== value);
      if (remaining.length) params.set(type, remaining.join(","));
      else params.delete(type);
    }
    push(params);
  };

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <button
          key={`${f.type}-${f.value}`}
          type="button"
          onClick={() => remove(f.type, f.value)}
          aria-label={fmt(t.catalog.removeFilter, { label: f.label })}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:border-accent hover:bg-muted"
        >
          {f.label}
          <X className="size-3.5 text-muted-foreground" />
        </button>
      ))}
      {filters.length > 1 && (
        <button
          type="button"
          onClick={() => startTransition(() => router.push(href("/catalog")))}
          className="ml-1 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {t.catalog.resetAll}
        </button>
      )}
    </div>
  );
}
