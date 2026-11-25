"use client";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  "",
);
const AUTH_BASE = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "").replace(/\/$/, "");

export class ApiRequestError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.details = details;
  }
}

const errorMessage = (payload, fallback) =>
  payload?.message || payload?.error?.message || payload?.details?.message || fallback;

async function getBearerToken() {
  const url = AUTH_BASE ? `${AUTH_BASE}/api/auth/token` : "/api/auth/token";

  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    headers: AUTH_BASE ? { Origin: window.location.origin } : undefined,
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok || !payload.token) {
    throw new ApiRequestError(
      errorMessage(payload, "Your session has expired. Please sign in again."),
      response.status,
    );
  }

  return payload.token;
}

async function request(path, { method = "GET", body, headers = {} } = {}) {
  const token = await getBearerToken();
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined && !isForm ? { "content-type": "application/json" } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      errorMessage(payload, `Request failed with status ${response.status}.`),
      response.status,
      payload.details,
    );
  }

  return payload;
}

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
