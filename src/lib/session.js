import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuth } from "@/lib/auth";
import { ROLE_DASHBOARD } from "@/lib/constants";
import { signInHref } from "@/lib/redirect";

/**
 * Data access layer for the current session.
 * Reads once per render pass and always uses the request headers, so the
 * cookie-backed session stays authoritative on the server.
 */
export const getSession = cache(async () => {
  const auth = await getAuth();
  return auth.api.getSession({ headers: await headers() });
});

export async function requireSession(returnTo) {
  const session = await getSession();

  if (!session?.user) {
    redirect(signInHref(returnTo));
  }

  return session;
}

/**
 * Allows only the given roles; everyone else is sent to their own dashboard
 * instead of seeing someone else's data. A trailing options object can carry a
 * same-site path so unauthenticated visitors return there after signing in.
 */
export async function requireRole(...args) {
  const last = args.at(-1);
  const options = last && typeof last === "object" ? args.pop() : {};
  const roles = args;
  const session = await requireSession(options.redirectTo);

  if (!roles.includes(session.user.role)) {
    redirect(ROLE_DASHBOARD[session.user.role] ?? "/sign-in");
  }

  return session;
}
