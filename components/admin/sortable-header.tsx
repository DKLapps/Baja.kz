"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

export function SortableHeader({
  field,
  label,
}: {
  field: string;
  label: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort");
  const currentOrder = searchParams.get("order") ?? "desc";
  const isActive = currentSort === field;
  const nextOrder = isActive && currentOrder === "asc" ? "desc" : "asc";

  const params = new URLSearchParams(searchParams.toString());
  params.set("sort", field);
  params.set("order", nextOrder);
  params.delete("page");

  const Icon = !isActive
    ? ArrowUpDown
    : currentOrder === "asc"
    ? ArrowUp
    : ArrowDown;

  return (
    <Link
      href={`${pathname}?${params.toString()}`}
      className="inline-flex items-center gap-1 uppercase hover:text-foreground transition-colors"
    >
      {label}
      <Icon
        className={`size-3 shrink-0 ${
          isActive ? "text-foreground" : "text-muted-foreground/60"
        }`}
      />
    </Link>
  );
}
