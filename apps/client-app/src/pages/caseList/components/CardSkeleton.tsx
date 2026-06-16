import { memo } from "react";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "card" | "circle" | "chart";
}

export const Skeleton = memo(function Skeleton({
  className = "",
  variant = "text",
}: SkeletonProps) {
  const base = "animate-shimmer rounded";

  const variants: Record<string, string> = {
    text: "h-4 w-full",
    card: "h-32 w-full rounded-xl",
    circle: "h-10 w-10 rounded-full",
    chart: "h-[280px] w-full rounded-xl",
  };

  return <div className={`${base} ${variants[variant]} ${className}`} />;
});

export const CardSkeleton = memo(function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <Skeleton variant="text" className="h-6 w-20 rounded-full" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-8" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
    </div>
  );
});
