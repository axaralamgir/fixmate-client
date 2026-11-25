import { fetchManaged } from "@/lib/managed-api";

export function getTechnicianServices() {
  return fetchManaged("/services/technician/mine");
}

export function getTechnicianService(id) {
  return fetchManaged(`/services/technician/mine/${encodeURIComponent(id)}`);
}

export function getAdminServices(status = "pending") {
  const params = new URLSearchParams({ status });
  return fetchManaged(`/services/admin?${params.toString()}`);
}
