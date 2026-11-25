import { fetchManaged } from "@/lib/managed-api";

/** Customer bookings are read on the server with the signed-in user's JWT. */
export function getCustomerBookings() {
  return fetchManaged("/bookings/mine");
}
