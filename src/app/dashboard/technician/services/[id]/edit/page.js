import ServiceForm from "@/components/services/service-form";
import { getTechnicianService } from "@/lib/managed-services";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Edit service" };
export const instant = false;

export default async function EditServicePage({ params }) {
  const { id } = await params;
  const session = await requireRole("technician");
  const service = await getTechnicianService(id);

  return <ServiceForm initialService={service} sessionUser={session.user} />;
}
