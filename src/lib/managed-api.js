import { headers } from "next/headers";

import { getAuth } from "@/lib/auth";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  "",
);

// The API runs on a free host that sleeps when idle, so its first response can
// take tens of seconds. These reads are safe to retry.
const REQUEST_TIMEOUT_MS = 30_000;
const RETRY_DELAY_MS = 1_000;
const RETRYABLE_STATUS = new Set([502, 503, 504]);
const ATTEMPTS = 2;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestPayload(path, token) {
  let lastError = null;

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    if (attempt > 0) {
      await delay(RETRY_DELAY_MS);
    }

    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      lastError = error;
      continue;
    }

    const payload = await response.json().catch(() => ({}));

    if (response.ok) {
      return payload;
    }

    if (RETRYABLE_STATUS.has(response.status)) {
      lastError = new Error(payload.message || `FixMate API responded ${response.status}.`);
      continue;
    }

    throw new Error(payload.message || "Could not load protected data.");
  }

  throw new Error(
    lastError?.name === "TimeoutError"
      ? "The FixMate API is taking too long to respond. Please try again."
      : "The FixMate API is waking up. Please try again in a moment.",
  );
}

/**
 * Server-side reads for authenticated management pages. The page already
 * checked the role with requireRole; Express re-checks the role and ownership
 * from this token before returning any data.
 */
export async function fetchManagedPayload(path) {
  const auth = await getAuth();
  const tokenResult = await auth.api.getToken({ headers: await headers() });
  const token = tokenResult?.token ?? tokenResult?.data?.token;

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  return requestPayload(path, token);
}

/** Convenience wrapper for endpoints whose useful response is `data`. */
export async function fetchManaged(path) {
  const payload = await fetchManagedPayload(path);
  return Array.isArray(payload.data) ? payload.data : [];
}
