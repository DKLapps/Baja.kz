"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function AdminFilterSelect({
  paramName,
  value,
  options,
  placeholder,
  className,
}: {
  paramName: string;
  value: string;
  options: { value: string; label: string }[];
  placeholder: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) {
      params.set(paramName, e.target.value);
    } else {
      params.delete(paramName);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <select
      value={value}
      onChange={handleChange}
      className={
        className ??
        "h-8 rounded-lg border border-input bg-background pl-2.5 pr-8 text-sm appearance-none bg-[image:var(--admin-select-chevron)] bg-no-repeat bg-[position:right_0.5rem_center] bg-[length:1rem] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus:outline-none"
      }
      style={{
        // Inline CSS var so we don't need a global stylesheet entry.
        ["--admin-select-chevron" as string]:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>\")",
      }}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
