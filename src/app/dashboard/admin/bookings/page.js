import AdminBookingsManager from "@/components/dashboard/admin-bookings-manager";
import { getAdminBookings } from "@/lib/managed-bookings";
import { requireRole } from "@/lib/session";

export const metadata = { title: "All bookings" };
export const instant = false;

export default async function AdminBookingsPage() {
  await requireRole("admin", { redirectTo: "/dashboard/admin/bookings" });
  const bookings = await getAdminBookings();

  return <AdminBookingsManager initialBookings={bookings} />;
}
