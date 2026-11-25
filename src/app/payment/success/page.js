import { ArrowLeft } from "lucide-react";

import PaymentSuccess from "@/components/payment/payment-success";
import ButtonLink from "@/components/shared/button-link";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment confirmed" };
export const instant = false;

export default async function PaymentSuccessPage({ searchParams }) {
  await requireRole("customer");
  const params = await searchParams;
  const rawSessionId = params.session_id;
  const sessionId = Array.isArray(rawSessionId) ? rawSessionId[0] : rawSessionId || "";

  return (
    <main id="main" className="container-page flex-1 py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        <ButtonLink href="/dashboard/customer/bookings" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" />
          Back to my bookings
        </ButtonLink>

        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Secure checkout
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold">Payment status</h1>
        </div>

        <PaymentSuccess sessionId={sessionId} />
      </div>
    </main>
  );
}
