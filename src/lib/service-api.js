"use client";

import { authenticatedRequest as request } from "@/lib/api-client";

export { ApiRequestError } from "@/lib/api-client";

export async function getMyServices() {
  const payload = await request("/services/technician/mine");
  return payload.data || [];
}

export async function getMyService(id) {
  const payload = await request(`/services/technician/mine/${encodeURIComponent(id)}`);
  return payload.data;
}

export async function createService(values) {
  const payload = await request("/services", { method: "POST", body: values });
  return payload.data;
}

export async function updateService(id, values) {
  const payload = await request(`/services/technician/mine/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: values,
  });
  return payload.data;
}

export async function setServiceAvailability(id, isAvailable) {
  const payload = await request(`/services/technician/mine/${encodeURIComponent(id)}/availability`, {
    method: "PATCH",
    body: { isAvailable },
  });
  return payload.data;
}

export async function deleteService(id) {
  return request(`/services/technician/mine/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getAdminServices(status = "pending") {
  const params = new URLSearchParams({ status });
  const payload = await request(`/services/admin?${params.toString()}`);
  return payload.data || [];
}

export async function setServiceApproval(id, approvalStatus) {
  const payload = await request(`/services/admin/${encodeURIComponent(id)}/approval`, {
    method: "PATCH",
    body: { approvalStatus },
  });
  return payload.data;
}

export async function uploadServiceImage(file) {
  const form = new FormData();
  form.append("image", file);
  const payload = await request("/uploads/image", { method: "POST", body: form });
  return payload.data;
}
