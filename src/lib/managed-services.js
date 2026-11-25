import { headers } from "next/headers";

import { auth } from "@/lib/auth";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  "",
);

/**
 * Server-side reads for authenticated management pages. The page already
 * checked the role with requireRole; Express re-checks the role and ownership
 * from this token before returning any data.
 */
async function fetchManaged(path) {
  const tokenResult = await auth.api.getToken({ headers: await headers() });
  const token = tokenResult?.token ?? tokenResult?.data?.token;

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Could not load service data.");
  }

  return payload.data || [];
}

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
