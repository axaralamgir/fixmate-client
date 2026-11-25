"use client";

import { authenticatedRequest } from "@/lib/api-client";

export async function getMyBookings() {
  const payload = await authenticatedRequest("/bookings/mine");
  return payload.data || [];
}

const withStatus = (path, status) => {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};

/** Read-only management lists; Express scopes both to the token identity. */
export async function getTechnicianBookings(status) {
  const payload = await authenticatedRequest(withStatus("/bookings/technician", status));
  return payload.data || [];
}

export async function getAdminBookings(status) {
  const payload = await authenticatedRequest(withStatus("/bookings/admin", status));
  return payload.data || [];
}

export async function createBooking(values) {
  const payload = await authenticatedRequest("/bookings", { method: "POST", body: values });
  return payload.data;
}

export async function cancelMyBooking(id) {
  const payload = await authenticatedRequest(`/bookings/mine/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  return payload.data;
}
