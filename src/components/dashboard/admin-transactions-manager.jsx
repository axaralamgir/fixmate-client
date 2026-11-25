"use client";

import { CreditCard, ReceiptText } from "lucide-react";

import DataCollection from "@/components/dashboard/data-collection";
import { buildPaymentColumns } from "@/components/dashboard/payment-columns";
import StatCard from "@/components/dashboard/stat-card";
import { formatPrice } from "@/lib/format";
import { paymentCustomerName, paymentServiceTitle } from "@/lib/payment-view";

export default function AdminTransactionsManager({ initialPayments = [], totalRevenue = 0 }) {
  const columns = buildPaymentColumns({ includeCustomer: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Administrator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Transactions</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Read-only payment records across the platform. Stripe checkout is enabled in Phase 9.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label="Total revenue" value={formatPrice(totalRevenue)} icon={CreditCard} />
        <StatCard label="Transactions" value={initialPayments.length} icon={ReceiptText} />
      </div>

      <DataCollection
        columns={columns}
        data={initialPayments}
        emptyTitle="No transactions yet"
        emptyDescription="Payments will appear here once customers complete checkout."
        renderCardHeader={(payment) => (
          <div className="min-w-0 pr-8">
            <p className="font-heading text-base font-semibold">{paymentServiceTitle(payment)}</p>
            <p className="truncate text-xs text-muted-foreground">{paymentCustomerName(payment)}</p>
          </div>
        )}
      />
    </div>
  );
}
