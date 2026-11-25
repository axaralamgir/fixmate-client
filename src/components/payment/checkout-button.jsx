"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { createCheckoutSession } from "@/lib/payment-api";

export default function CheckoutButton({ bookingId, amount }) {
  const [opening, setOpening] = useState(false);

  const startCheckout = async () => {
    setOpening(true);

    try {
      const payload = await createCheckoutSession(bookingId);
      const url = payload?.data?.url;

      if (!url) {
        throw new Error("Stripe did not return a checkout URL.");
      }

      toast.success("Opening secure checkout…");
      window.location.assign(url);
    } catch (error) {
      toast.error(error.message || "Could not open checkout. Please try again.");
      setOpening(false);
    }
  };

  return (
    <Button onClick={startCheckout} disabled={opening} size="lg" className="w-full sm:w-auto">
      {opening ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <CreditCard aria-hidden="true" />
      )}
      {opening ? "Opening checkout…" : `Pay ${formatPrice(amount)} securely`}
    </Button>
  );
}
