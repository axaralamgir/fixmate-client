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

/** Every Express call uses a fresh Better Auth JWT and no stored client identity. */
export async function authenticatedRequest(path, { method = "GET", body, headers = {} } = {}) {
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
