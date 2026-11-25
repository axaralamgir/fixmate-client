/**
 * Only same-site paths may be used as a sign-in return target. This blocks
 * protocol-relative URLs, backslash tricks and control characters before they
 * reach either the redirect or the sign-in form.
 */
export function safeReturnPath(value) {
  if (typeof value !== "string") return null;

  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return null;
  }
  if (/[\u0000-\u001f\u007f]/.test(path)) {
    return null;
  }

  try {
    const base = "http://fixmate.local";
    const url = new URL(path, base);
    if (url.origin !== base) return null;
    return `${url.pathname}${url.search}${url.hash}` || null;
  } catch {
    return null;
  }
}

export function signInHref(returnTo) {
  const path = safeReturnPath(returnTo);
  return path ? `/sign-in?redirectTo=${encodeURIComponent(path)}` : "/sign-in";
}
