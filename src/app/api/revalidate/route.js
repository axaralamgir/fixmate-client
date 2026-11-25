import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";

function matchesSecret(provided, expected) {
  if (!provided || !expected) return false;
  const actual = Buffer.from(provided);
  const configured = Buffer.from(expected);
  return actual.length === configured.length && timingSafeEqual(actual, configured);
}

/** Server-to-server webhook used by Express after visibility-changing writes. */
export async function POST(request) {
  const configured = process.env.REVALIDATE_SECRET;
  const provided = request.headers.get("x-revalidate-secret");

  if (!matchesSecret(provided, configured)) {
    return Response.json({ success: false, message: "Invalid revalidation secret." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  if (body?.tag !== "services") {
    return Response.json({ success: false, message: "Unknown cache tag." }, { status: 400 });
  }

  // expire: 0 prevents a rejected or hidden listing from lingering in the cache.
  revalidateTag("services", { expire: 0 });

  return Response.json({ success: true, revalidated: true, tag: "services" });
}
