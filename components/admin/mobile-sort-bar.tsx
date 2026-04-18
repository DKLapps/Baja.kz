"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";

type SortField = { value: string; label: string };

export function MobileSortBar({
  fields,
  defaultField,
  defaultOrder = "desc",
}: {
  fields: SortField[];
  defaultField: string;
  defaultOrder?: "asc" | "desc";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("sort") ?? defaultField;
  const currentOrder: "asc" | "desc" =
    searchParams.get("order") === "asc" ? "asc" : defaultOrder;

  function pushWith(sort: string, order: "asc" | "desc") {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", sort);
    params.set("order", order);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    pushWith(e.target.value, currentOrder);
  }

  function toggleOrder() {
    pushWith(currentSort, currentOrder === "asc" ? "desc" : "asc");
  }

  return (
    <div className="flex items-center gap-2 md:hidden">
      <label className="text-xs text-muted-foreground shrink-0">Сорт.</label>
      <select
        value={currentSort}
        onChange={handleSortChange}
        className="h-8 flex-1 min-w-0 rounded-lg border border-input bg-background pl-2.5 pr-8 text-sm appearance-none bg-[image:var(--admin-select-chevron)] bg-no-repeat bg-[position:right_0.5rem_center] bg-[length:1rem] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus:outline-none"
        style={{
          ["--admin-select-chevron" as string]:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>\")",
        }}
      >
        {fields.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={toggleOrder}
        aria-label={
          currentOrder === "asc"
            ? "По возрастанию — переключить"
            : "По убыванию — переключить"
        }
        className="grid size-8 shrink-0 place-items-center rounded-lg border border-input bg-background text-foreground transition-colors hover:bg-muted"
      >
        {currentOrder === "asc" ? (
          <ArrowUp className="size-4" />
        ) : (
          <ArrowDown className="size-4" />
        )}
      </button>
    </div>
  );
}
