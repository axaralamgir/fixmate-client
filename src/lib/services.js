import { cacheLife, cacheTag } from "next/cache";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  "",
);

const parseServices = async (response) => {
  if (!response.ok) return [];
  const payload = await response.json();
  return Array.isArray(payload.data) ? payload.data : [];
};

/**
 * Public service reads are cached so the static shell can render without
 * waiting on Express. Tag them so admin approval changes can invalidate them.
 */
export async function getPublicServices({
  category = "",
  mode = "",
  query = "",
  sort = "newest",
  limit = 24,
} = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag("services");

  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (mode) params.set("mode", mode);
  if (query) params.set("q", query);
  if (sort) params.set("sort", sort);
  if (limit) params.set("limit", String(limit));

  try {
    const response = await fetch(`${API_BASE}/services?${params.toString()}`);
    return await parseServices(response);
  } catch {
    return [];
  }
}

export async function getPublicService(id) {
  if (!id) return null;
  return fetchPublicService(id);
}

/** `"use cache"` must be the first statement of the cacheable function. */
async function fetchPublicService(id) {
  "use cache";
  cacheLife("minutes");
  cacheTag("services", `service:${id}`);

  try {
    const response = await fetch(`${API_BASE}/services/${encodeURIComponent(id)}`);
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.data ?? null;
  } catch {
    return null;
  }
}
