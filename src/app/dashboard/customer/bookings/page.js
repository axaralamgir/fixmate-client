import CustomerBookingsManager from "@/components/bookings/customer-bookings-manager";
import { getCustomerBookings } from "@/lib/managed-bookings";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My bookings" };
export const instant = false;

export default async function CustomerBookingsPage() {
  await requireRole("customer", { redirectTo: "/dashboard/customer/bookings" });
  const bookings = await getCustomerBookings();

  return <CustomerBookingsManager initialBookings={bookings} />;
}
