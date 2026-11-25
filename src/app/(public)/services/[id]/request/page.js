import { notFound } from "next/navigation";

import RequestRepairForm from "@/components/bookings/request-repair-form";
import { requireRole } from "@/lib/session";
import { getPublicService } from "@/lib/services";

export const metadata = { title: "Request repair" };
export const instant = false;

export default async function RequestRepairPage({ params }) {
  const { id } = await params;
  const service = await getPublicService(id);

  if (!service) {
    notFound();
  }

  const returnTo = `/services/${encodeURIComponent(id)}/request`;
  const session = await requireRole("customer", { redirectTo: returnTo });

  return (
    <div className="container-page py-10 sm:py-14">
      <RequestRepairForm service={service} sessionUser={session.user} />
    </div>
  );
}
