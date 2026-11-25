import { Skeleton } from "@/components/ui/skeleton";

/** Generic loading UI for routes that do not have a more specific skeleton. */
export default function PageSkeleton() {
  return (
    <div className="container-page py-12 sm:py-16" aria-busy="true" aria-label="Loading page">
      <div className="max-w-3xl">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-3 h-9 w-4/5 max-w-xl" />
        <Skeleton className="mt-4 h-4 w-full max-w-2xl" />
        <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-card p-5">
            <Skeleton className="aspect-[8/5] w-full rounded-xl" />
            <Skeleton className="mt-5 h-4 w-4/5" />
            <Skeleton className="mt-3 h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-2/3" />
            <Skeleton className="mt-6 h-8 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
