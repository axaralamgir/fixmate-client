"use client";

import { authenticatedRequest as request } from "@/lib/api-client";

export async function updateProfile(values) {
  const payload = await request("/profile", { method: "PATCH", body: values });
  return payload.data;
}

/** Profile photos use the same allowlisted upload endpoint as service images. */
export async function uploadProfileImage(file) {
  const form = new FormData();
  form.append("image", file);
  const payload = await request("/uploads/image", { method: "POST", body: form });
  return payload.data;
}
