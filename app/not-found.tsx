import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-extrabold tracking-tighter text-muted-foreground/30 md:text-9xl">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">
        Страница не найдена
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Возможно, товар был удален или вы перешли по неверной ссылке.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          На главную
        </Link>
        <Link
          href="/catalog"
          className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted"
        >
          В каталог
        </Link>
      </div>
    </section>
  );
}
