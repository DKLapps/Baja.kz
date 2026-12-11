"use client";

import { useRouter, usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { stripLocale } from "@/lib/i18n/config";
import { useI18n } from "@/components/i18n/locale-provider";

export function MobileBackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();

  const isHome = stripLocale(pathname || "/") === "/";

  // Always render a size-10 box to keep the logo centered;
  // on homepage it's an invisible spacer
  if (isHome) {
    return <span className="size-10 md:hidden" aria-hidden="true" />;
  }

  return (
    <button
      onClick={() => router.back()}
      aria-label={t.common.back}
      className="flex size-10 items-center justify-center rounded-lg text-header-foreground transition-colors hover:bg-white/10 md:hidden"
    >
      <ChevronLeft className="size-5" />
    </button>
  );
}
