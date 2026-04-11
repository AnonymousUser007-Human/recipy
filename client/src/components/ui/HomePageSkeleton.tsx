import { SkeletonCategoryRow } from "./SkeletonCategoryRow";
import { SkeletonRecipeCard } from "./SkeletonRecipeCard";
import { SkeletonTrending } from "./SkeletonTrending";
import { Skeleton } from "./Skeleton";

export function HomePageSkeleton() {
  return (
    <div className="space-y-16">
      <div className="space-y-6">
        <Skeleton className="h-9 w-56 max-w-full" variant="line" />
        <SkeletonTrending />
      </div>
      <div className="space-y-6">
        <Skeleton className="h-8 w-64 max-w-full" variant="line" />
        <SkeletonCategoryRow />
      </div>
      <div className="space-y-6">
        <Skeleton className="h-8 w-52 max-w-full" variant="line" />
        <div className="flex flex-wrap justify-center gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SkeletonRecipeCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
