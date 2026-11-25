import AdminServiceReview from "@/components/services/admin-service-review";
import { getAdminServices } from "@/lib/managed-services";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Service approvals" };
export const instant = false;

export default async function AdminServicesPage() {
  await requireRole("admin");
  const services = await getAdminServices("pending");

  return <AdminServiceReview initialServices={services} initialStatus="pending" />;
}
