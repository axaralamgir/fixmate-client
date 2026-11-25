import { ArrowLeft, CircleX } from "lucide-react";

import ButtonLink from "@/components/shared/button-link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Payment cancelled" };
export const instant = false;

export default async function PaymentCancelPage({ searchParams }) {
  const params = await searchParams;
  const rawBookingId = params.bookingId;
  const bookingId = Array.isArray(rawBookingId) ? rawBookingId[0] : rawBookingId || "";

  return (
    <main id="main" className="container-page flex-1 py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        <ButtonLink href="/dashboard/customer/bookings" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" />
          Back to my bookings
        </ButtonLink>

        <Card>
          <CardHeader className="items-center text-center">
            <CircleX className="size-8 text-muted-foreground" aria-hidden="true" />
            <CardTitle>Payment cancelled</CardTitle>
            <CardDescription>
              No charge was made. You can return to the booking and try again whenever you are
              ready.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap justify-center gap-2">
            {bookingId ? (
              <ButtonLink href={`/payment/${bookingId}`}>Return to checkout</ButtonLink>
            ) : null}
            <ButtonLink href="/dashboard/customer/bookings" variant="outline">
              My bookings
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
