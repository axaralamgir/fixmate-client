import MyServicesManager from "@/components/services/my-services-manager";
import { getTechnicianServices } from "@/lib/managed-services";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My services" };
export const instant = false;

export default async function TechnicianServicesPage() {
  await requireRole("technician");
  const services = await getTechnicianServices();

  return <MyServicesManager initialServices={services} />;
}
