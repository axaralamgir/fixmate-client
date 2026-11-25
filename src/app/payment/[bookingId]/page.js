import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, House, Info } from "lucide-react";

import CheckoutButton from "@/components/payment/checkout-button";
import ButtonLink from "@/components/shared/button-link";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { bookingAmount, formatDate, formatPrice } from "@/lib/format";
import { getCustomerBookings } from "@/lib/managed-bookings";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Checkout" };
export const instant = false;

export default async function PaymentPage({ params }) {
  await requireRole("customer");
  const { bookingId } = await params;
  const bookings = await getCustomerBookings();
  const booking = bookings.find((item) => item.id === bookingId);

  // /bookings/mine is the only source: a booking the customer does not own
  // looks exactly like a missing booking here.
  if (!booking) {
    notFound();
  }

  const canPay = booking.status === "completed" && booking.paymentStatus === "unpaid";

  return (
    <main id="main" className="container-page flex-1 py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my bookings
        </Link>

        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Secure checkout
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold">Pay for your repair</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Confirm the details below before payment is available.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span>{booking.serviceTitle || "Repair service"}</span>
              <Badge variant="outline">{booking.serviceCategory}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={booking.paymentStatus} />
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Technician</dt>
                <dd className="font-medium">{booking.technicianName || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Preferred date</dt>
                <dd className="font-medium">{formatDate(booking.preferredDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Service mode</dt>
                <dd className="font-medium">{booking.serviceMode || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Amount due</dt>
                <dd className="font-heading text-lg font-bold text-primary">
                  {formatPrice(bookingAmount(booking))}
                </dd>
              </div>
            </dl>

            {canPay ? (
              <CheckoutButton bookingId={booking.id} amount={bookingAmount(booking)} />
            ) : (
              <div className="flex items-start gap-3 rounded-lg bg-muted/60 p-4 text-sm">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-muted-foreground">
                  {booking.paymentStatus === "paid"
                    ? "This job has already been paid. View your payment history for the receipt."
                    : "Payment opens when the technician marks this job as completed."}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/dashboard/customer/bookings" variant="outline">
                Back to bookings
              </ButtonLink>
              <ButtonLink href="/" variant="ghost">
                <House />
                Home
              </ButtonLink>
            </div>
          </CardContent>
        </Card>

        {canPay ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <CreditCard className="size-3.5" aria-hidden="true" />
            Card details are entered on Stripe&apos;s secure checkout page, never on FixMate.
          </p>
        ) : null}
      </div>
    </main>
  );
}
