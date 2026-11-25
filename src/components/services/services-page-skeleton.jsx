import ServiceGridSkeleton from "@/components/services/service-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ServicesPageSkeleton() {
  return (
    <div className="container-page py-12 sm:py-16" aria-busy="true" aria-label="Loading services">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-3 h-8 w-72 max-w-full" />
      <Skeleton className="mt-3 h-4 w-full max-w-lg" />
      <Skeleton className="mt-8 h-28 w-full rounded-2xl" />
      <div className="mt-7">
        <ServiceGridSkeleton count={6} />
      </div>
    </div>
  );
}
