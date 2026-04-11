import { cn } from "./cn";

type SkeletonProps = {
  className?: string;
  variant?: "rect" | "line" | "circle";
};

export function Skeleton({ className, variant = "rect" }: SkeletonProps) {
  const base = "shimmer-bg rounded-md";
  const variants = {
    rect: "",
    line: "h-3 rounded-full",
    circle: "rounded-full aspect-square",
  };
  return <div className={cn(base, variants[variant], className)} aria-hidden />;
}
