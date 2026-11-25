"use client";

import DataCollection from "@/components/dashboard/data-collection";
import { buildPaymentColumns } from "@/components/dashboard/payment-columns";
import { paymentServiceTitle } from "@/lib/payment-view";

export default function CustomerPaymentsManager({ initialPayments = [] }) {
  const columns = buildPaymentColumns();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Customer workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Payment history</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A read-only record of payments confirmed through Stripe checkout.
        </p>
      </div>

      <DataCollection
        columns={columns}
        data={initialPayments}
        emptyTitle="No payments yet"
        emptyDescription="Paid jobs will appear here after you complete Stripe checkout."
        renderCardHeader={(payment) => (
          <p className="font-heading text-base font-semibold">
            {paymentServiceTitle(payment)}
          </p>
        )}
      />
    </div>
  );
}
