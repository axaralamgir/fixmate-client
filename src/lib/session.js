import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD } from "@/lib/constants";

/**
 * Data access layer for the current session.
 * Reads once per render pass and always uses the request headers, so the
 * cookie-backed session stays authoritative on the server.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireSession() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  return session;
}

/**
 * Allows only the given roles; everyone else is sent to their own dashboard
 * instead of seeing someone else's data.
 */
export async function requireRole(...roles) {
  const session = await requireSession();

  if (!roles.includes(session.user.role)) {
    redirect(ROLE_DASHBOARD[session.user.role] ?? "/sign-in");
  }

  return session;
}
