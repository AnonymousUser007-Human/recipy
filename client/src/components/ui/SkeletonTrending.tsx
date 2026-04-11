import { Skeleton } from "./Skeleton";

export function SkeletonTrending() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
        >
          <Skeleton className="h-48 w-full rounded-none md:h-56" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-6 w-2/3" variant="line" />
            <Skeleton className="h-4 w-full" variant="line" />
            <Skeleton className="h-4 w-1/3" variant="line" />
          </div>
        </div>
      ))}
    </div>
  );
}
