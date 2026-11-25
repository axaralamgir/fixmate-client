import { SearchX } from "lucide-react";

import ButtonLink from "@/components/shared/button-link";
import ServiceCard from "@/components/services/service-card";

export default function ServiceGrid({
  services,
  emptyTitle = "No services yet",
  emptyDescription = "Approved services will appear here as soon as technicians publish them.",
  emptyHref = "/services",
  emptyLabel = "Browse all services",
}) {
  if (!services?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SearchX className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-semibold">{emptyTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {emptyDescription}
        </p>
        <ButtonLink href={emptyHref} variant="outline" className="mt-6">
          {emptyLabel}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => (
        <ServiceCard key={service.id} service={service} priority={index < 3} />
      ))}
    </div>
  );
}
