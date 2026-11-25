"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import ButtonLink from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { verifyCheckoutSession } from "@/lib/payment-api";

export default function PaymentSuccess({ sessionId }) {
  const [state, setState] = useState(() =>
    sessionId
      ? { status: "loading", payment: null, error: "" }
      : { status: "error", payment: null, error: "No Stripe session was returned." },
  );

  useEffect(() => {
    if (!sessionId) return;

    let active = true;

    const verify = async () => {
      try {
        const payload = await verifyCheckoutSession(sessionId);
        if (active) {
          setState({ status: "success", payment: payload.data?.payment || null, error: "" });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            payment: null,
            error: error.message || "Could not verify this payment.",
          });
        }
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [sessionId]);

  if (state.status === "loading") {
    return (
      <Card>
        <CardHeader className="items-center text-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
          <CardTitle>Confirming your payment</CardTitle>
          <CardDescription>Verifying the session with Stripe and FixMate.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (state.status === "error") {
    return (
      <Card>
        <CardHeader className="items-center text-center">
          <XCircle className="size-8 text-destructive" aria-hidden="true" />
          <CardTitle>Payment not confirmed</CardTitle>
          <CardDescription>{state.error}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-2">
          <ButtonLink href="/dashboard/customer/bookings">Back to my bookings</ButtonLink>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <CheckCircle2 className="size-8 text-primary" aria-hidden="true" />
        <CardTitle>Payment confirmed</CardTitle>
        <CardDescription>Your repair job is now marked as paid.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {state.payment ? (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Amount paid</dt>
              <dd className="font-heading text-lg font-bold text-primary">
                {formatPrice(state.payment.amount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Service</dt>
              <dd className="font-medium">{state.payment.serviceTitle || "Repair service"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Booking</dt>
              <dd className="font-mono text-xs">{state.payment.bookingId}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Reference</dt>
              <dd className="font-mono text-xs break-all">{state.payment.transactionId || "—"}</dd>
            </div>
          </dl>
        ) : null}

        <div className="flex flex-wrap justify-center gap-2">
          <ButtonLink href="/dashboard/customer/payments">View payment history</ButtonLink>
          <ButtonLink href="/dashboard/customer/bookings" variant="outline">
            Back to my bookings
          </ButtonLink>
        </div>
      </CardContent>
    </Card>
  );
}
