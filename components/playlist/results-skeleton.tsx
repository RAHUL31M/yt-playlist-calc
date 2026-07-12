import { Skeleton } from "@/components/ui/skeleton";

export function ResultsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading playlist results">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-28 rounded-md" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>

      <Skeleton className="h-16 w-64" />
      <Skeleton className="h-8 w-full rounded-full" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>

      <Skeleton className="h-80 w-full" />
    </div>
  );
}
