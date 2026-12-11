"use client";

import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/locale-provider";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
        {t.errors.errorTitle}
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        {t.errors.errorText}
      </p>
      <div className="mt-8 flex gap-4">
        <button
          onClick={reset}
          className="inline-flex items-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t.errors.reload}
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted"
        >
          {t.common.toHome}
        </Link>
      </div>
    </section>
  );
}
