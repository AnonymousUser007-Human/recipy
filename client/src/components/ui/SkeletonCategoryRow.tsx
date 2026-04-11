import { Skeleton } from "./Skeleton";

export function SkeletonCategoryRow() {
  return (
    <div className="flex flex-wrap justify-center gap-2 lg:justify-between">
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton
          key={i}
          className="h-16 w-full rounded-lg sm:w-auto lg:w-52"
        />
      ))}
    </div>
  );
}
