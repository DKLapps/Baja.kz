"use client";

import { useRouter, usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export function MobileBackButton() {
  const router = useRouter();
  const pathname = usePathname();

  const isHome = pathname === "/";

  // Always render a size-10 box to keep the logo centered;
  // on homepage it's an invisible spacer
  if (isHome) {
    return <span className="size-10 md:hidden" aria-hidden="true" />;
  }

  return (
    <button
      onClick={() => router.back()}
      aria-label="Назад"
      className="flex size-10 items-center justify-center rounded-lg text-header-foreground transition-colors hover:bg-white/10 md:hidden"
    >
      <ChevronLeft className="size-5" />
    </button>
  );
}
