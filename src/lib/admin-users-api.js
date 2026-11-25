"use client";

import { authenticatedRequest as request } from "@/lib/api-client";

export async function getAdminUsers() {
  const payload = await request("/admin/users");
  return payload.data || [];
}

export async function updateUserRole(id, role) {
  const payload = await request(`/admin/users/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: { role },
  });
  return payload.data;
}
