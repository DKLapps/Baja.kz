export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
      {/* Title skeleton */}
      <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-md bg-muted" />

      {/* Grid skeleton */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border p-4">
            <div className="aspect-square w-full animate-pulse rounded-lg bg-muted" />
            <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-muted" />
            <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
