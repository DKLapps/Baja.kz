export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="aspect-square w-full bg-muted sm:aspect-[4/3]" />
          <div className="p-2.5 sm:p-4">
            <div className="h-3 w-16 rounded bg-muted" />
            <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
            <div className="mt-1.5 h-4 w-1/2 rounded bg-muted" />
            <div className="mt-4 h-5 w-20 rounded bg-muted" />
            <div className="mt-2 h-5 w-16 rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
