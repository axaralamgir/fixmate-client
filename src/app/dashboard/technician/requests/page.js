import TechnicianRequestsManager from "@/components/bookings/technician-requests-manager";
import { getTechnicianBookings } from "@/lib/managed-bookings";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage requests" };
export const instant = false;

export default async function TechnicianRequestsPage() {
  await requireRole("technician", { redirectTo: "/dashboard/technician/requests" });
  const bookings = await getTechnicianBookings();

  return <TechnicianRequestsManager initialBookings={bookings} />;
}
