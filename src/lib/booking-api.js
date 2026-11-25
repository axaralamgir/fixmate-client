"use client";

import { authenticatedRequest } from "@/lib/api-client";

export async function getMyBookings() {
  const payload = await authenticatedRequest("/bookings/mine");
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
