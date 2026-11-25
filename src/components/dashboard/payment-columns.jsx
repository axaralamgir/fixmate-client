import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { formatDate, formatPrice } from "@/lib/format";
import {
  paymentAmount,
  paymentCustomerName,
  paymentDate,
  paymentServiceTitle,
  paymentStatus,
  paymentTechnicianName,
  paymentTransactionId,
} from "@/lib/payment-view";

/** Shared read-only payment columns for customer history and admin transactions. */
export function buildPaymentColumns({ includeCustomer = false } = {}) {
  const columns = [
    {
      key: "serviceTitle",
      label: "Service",
      render: (payment) => (
        <div className="min-w-0">
          <p className="font-semibold">{paymentServiceTitle(payment)}</p>
          {payment.bookingId ? (
            <p className="text-xs text-muted-foreground">Booking {payment.bookingId}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: "technicianName",
      label: "Technician",
      render: (payment) => paymentTechnicianName(payment),
    },
  ];

  if (includeCustomer) {
    columns.push({
      key: "customerName",
      label: "Customer",
      render: (payment) => paymentCustomerName(payment),
    });
  }

  columns.push(
    {
      key: "amount",
      label: "Amount",
      render: (payment) => (
        <span className="font-semibold text-primary">{formatPrice(paymentAmount(payment))}</span>
      ),
    },
    {
      key: "transactionId",
      label: "Transaction ID",
      render: (payment) => (
        <span className="font-mono text-xs">{paymentTransactionId(payment)}</span>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (payment) => formatDate(paymentDate(payment)),
    },
    {
      key: "status",
      label: "Status",
      render: (payment) => <PaymentStatusBadge status={paymentStatus(payment)} />,
    },
  );

  return columns;
}
