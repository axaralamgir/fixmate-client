import ServiceForm from "@/components/services/service-form";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Add service" };
export const instant = false;

export default async function NewServicePage() {
  const session = await requireRole("technician");
  return <ServiceForm sessionUser={session.user} />;
}
