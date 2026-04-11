import { Skeleton } from "./Skeleton";

/** Matches RecipeCard fixed height layout */
export function SkeletonRecipeCard() {
  return (
    <div className="flex h-[26.5rem] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <Skeleton className="h-40 w-full shrink-0 rounded-none" />
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <Skeleton className="h-12 w-full rounded-lg" variant="line" />
        <div className="mt-3 space-y-2">
          <Skeleton className="h-3 w-full" variant="line" />
          <Skeleton className="h-3 w-4/5" variant="line" />
        </div>
        <div className="mt-4 flex gap-2">
          <Skeleton className="h-7 w-20 rounded-full" variant="line" />
          <Skeleton className="h-7 w-16 rounded-full" variant="line" />
        </div>
        <Skeleton className="mt-4 h-3 w-32" variant="line" />
        <div className="mt-auto flex justify-between border-t border-border pt-4">
          <Skeleton className="h-8 w-16 rounded-full" variant="line" />
          <Skeleton className="h-8 w-24 rounded-full" variant="line" />
        </div>
      </div>
    </div>
  );
}
