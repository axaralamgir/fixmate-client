import { authenticatedRequest } from "@/lib/api-client";

/** The client sends only a booking ID; Express owns amount, identity and status. */
export function createCheckoutSession(bookingId) {
  return authenticatedRequest("/payments/checkout", {
    method: "POST",
    body: { bookingId },
  });
}

/** Called after Stripe redirects back to the authenticated success page. */
export function verifyCheckoutSession(sessionId) {
  return authenticatedRequest(
    `/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
  );
}
