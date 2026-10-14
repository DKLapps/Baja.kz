export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-16">
      {/* Title skeleton */}
      <div className="h-7 w-48 animate-pulse rounded-md bg-muted sm:h-8 sm:w-64" />
      <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded-md bg-muted sm:mt-3 sm:w-96" />

      {/* Grid skeleton */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 sm:mt-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border p-2.5 sm:p-4">
            <div className="aspect-square w-full animate-pulse rounded-lg bg-muted" />
            <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-muted sm:mt-4 sm:h-4" />
            <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-muted sm:mt-2" />
            <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-muted sm:mt-3 sm:h-5" />
          </div>
        ))}
      </div>
    </div>
  );
}
