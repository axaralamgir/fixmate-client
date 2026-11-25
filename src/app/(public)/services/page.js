import { Suspense } from "react";

import SectionHeading from "@/components/shared/section-heading";
import ServiceFilters from "@/components/services/service-filters";
import ServiceGrid from "@/components/services/service-grid";
import ServicesPageSkeleton from "@/components/services/services-page-skeleton";
import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import { getPublicServices } from "@/lib/services";

export const metadata = {
  title: "Browse services",
  description:
    "Browse approved and available repair services on FixMate. Compare prices, service modes and technician areas.",
};

async function ServicesContent({ searchParams }) {
  const { category, mode, q } = await searchParams;

  const activeCategory = SERVICE_CATEGORIES.includes(category) ? category : "";
  const activeMode = SERVICE_MODES.includes(mode) ? mode : "";
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";

  let services = await getPublicServices({ category: activeCategory, limit: 50 });

  if (activeMode) {
    services = services.filter((service) => service.serviceMode === activeMode);
  }

  if (query) {
    const needle = query.toLowerCase();
    services = services.filter((service) =>
      [service.title, service.description, service.category, service.technicianName].some((value) =>
        String(value ?? "").toLowerCase().includes(needle),
      ),
    );
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <SectionHeading
        eyebrow="Service directory"
        title="Find the right repair"
        description="Every listing below is approved by FixMate and currently available to book."
      />

      <div className="mt-8">
        <ServiceFilters category={activeCategory} mode={activeMode} query={query} />
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{services.length}</span>{" "}
          {services.length === 1 ? "service" : "services"} found
          {activeCategory ? ` in ${activeCategory}` : ""}
        </p>
        {activeCategory || activeMode || query ? (
          <p className="text-xs text-muted-foreground">Filters are reflected in the URL.</p>
        ) : null}
      </div>

      <div className="mt-5">
        <ServiceGrid
          services={services}
          emptyTitle="No matching services"
          emptyDescription="Try another category or clear your filters. Hidden and unapproved listings are never shown."
          emptyHref="/services"
          emptyLabel="Clear filters"
        />
      </div>
    </div>
  );
}

export default function ServicesPage({ searchParams }) {
  return (
    <Suspense fallback={<ServicesPageSkeleton />}>
      <ServicesContent searchParams={searchParams} />
    </Suspense>
  );
}
