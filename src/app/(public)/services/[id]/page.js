import { notFound } from "next/navigation";

import ServiceDetail from "@/components/services/service-detail";
import { getSession } from "@/lib/session";
import { getPublicService } from "@/lib/services";

// The repair-request call to action depends on the request's session.
export const instant = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const service = await getPublicService(id);

  if (!service) {
    return { title: "Service not found" };
  }

  return {
    title: service.title,
    description: service.description,
  };
}

export default async function ServiceDetailPage({ params }) {
  const { id } = await params;
  const [service, session] = await Promise.all([getPublicService(id), getSession()]);

  if (!service) {
    notFound();
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <ServiceDetail service={service} user={session?.user ?? null} />
    </div>
  );
}
