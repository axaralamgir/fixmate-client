import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { safeReturnPath } from "@/lib/redirect";

/**
 * Optimistic check only. The real authorization happens in the dashboard
 * layout on the server, where the session is read from the database.
 */
export function proxy(request) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const signInUrl = new URL("/sign-in", request.url);
    const requestedPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    const redirectTo = safeReturnPath(requestedPath) ?? request.nextUrl.pathname;
    signInUrl.searchParams.set("redirectTo", redirectTo);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
