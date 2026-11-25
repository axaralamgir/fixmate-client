import { fetchManaged, fetchManagedPayload } from "@/lib/managed-api";

/** Customer bookings are read on the server with the signed-in user's JWT. */
export function getCustomerBookings() {
  return fetchManaged("/bookings/mine");
}

const withStatus = (path, status) => {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};

/** Technician bookings are always scoped to the token identity on the server. */
export function getTechnicianBookings(status) {
  return fetchManaged(withStatus("/bookings/technician", status));
}

export function getTechnicianBookingsPayload(status) {
  return fetchManagedPayload(withStatus("/bookings/technician", status));
}

export function getAdminBookings(status) {
  return fetchManaged(withStatus("/bookings/admin", status));
}

export function getAdminBookingsPayload(status) {
  return fetchManagedPayload(withStatus("/bookings/admin", status));
}
