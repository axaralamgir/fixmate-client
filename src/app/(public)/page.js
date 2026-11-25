import ButtonLink from "@/components/shared/button-link";
import SectionHeading from "@/components/shared/section-heading";
import CategoryGrid from "@/components/home/category-grid";
import Hero from "@/components/home/hero";
import HowItWorks from "@/components/home/how-it-works";
import TrustSection from "@/components/home/trust-section";
import ServiceGrid from "@/components/services/service-grid";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { getPublicServices } from "@/lib/services";

export default async function HomePage() {
  const services = await getPublicServices({ limit: 50 });
  const featured = services.slice(0, 6);

  const counts = Object.fromEntries(
    SERVICE_CATEGORIES.map((category) => [
      category,
      services.filter((service) => service.category === category).length,
    ]),
  );
  const technicianCount = new Set(
    services.map((service) => service.technicianName).filter(Boolean),
  ).size;

  return (
    <>
      <Hero />

      <section className="container-page py-16 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Featured services"
            title="Popular repairs, ready to book"
            description="The newest approved and available services from verified technicians."
          />
          <ButtonLink href="/services" variant="outline" className="h-10 shrink-0 px-4">
            View all services
          </ButtonLink>
        </div>

        <div className="mt-9">
          <ServiceGrid
            services={featured}
            emptyTitle="No featured services yet"
            emptyDescription="Approved listings will show up here as soon as technicians publish them."
          />
        </div>
      </section>

      <HowItWorks />
      <CategoryGrid counts={counts} />
      <TrustSection
        stats={{
          serviceCount: services.length,
          categoryCount: Object.values(counts).filter((count) => count > 0).length,
          technicianCount,
        }}
      />
    </>
  );
}
