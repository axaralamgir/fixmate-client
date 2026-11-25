import { Skeleton } from "@/components/ui/skeleton";

export default function ServiceDetailSkeleton() {
  return (
    <div className="container-page py-10 sm:py-14" aria-busy="true" aria-label="Loading service">
      <Skeleton className="h-3 w-32" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
        <div>
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
          <div className="mt-8 space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-10 w-40" />
          <Skeleton className="mt-5 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-4/5" />
          <Skeleton className="mt-8 h-11 w-full rounded-lg" />
          <Skeleton className="mt-3 h-11 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
