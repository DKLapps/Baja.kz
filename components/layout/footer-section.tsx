"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      {/* Mobile: clickable accordion header */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-3 sm:hidden"
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider">{title}</h3>
        <ChevronDown className={`size-4 text-header-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {/* Desktop: static header */}
      <h3 className="mb-4 hidden text-sm font-semibold uppercase tracking-wider sm:block">
        {title}
      </h3>

      {/* Content: collapsible on mobile, always visible on desktop */}
      <div
        className={`overflow-hidden transition-all duration-200 sm:max-h-none sm:opacity-100 ${
          open ? "max-h-96 opacity-100 pb-4" : "max-h-0 opacity-0 sm:pb-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
