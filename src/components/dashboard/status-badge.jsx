import { Badge } from "@/components/ui/badge";
import {
  APPROVAL_STATUS_LABELS,
  APPROVAL_STATUS_VARIANTS,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_VARIANTS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_VARIANTS,
} from "@/lib/constants";

/** Consistent booking status labels and variants across every dashboard list. */
export function BookingStatusBadge({ status }) {
  const label = BOOKING_STATUS_LABELS[status] || status || "Unknown";
  const variant = BOOKING_STATUS_VARIANTS[status] || "secondary";
  return <Badge variant={variant}>{label}</Badge>;
}

/** Payment status is never inferred from job status — it comes from the API. */
export function PaymentStatusBadge({ status }) {
  const label = PAYMENT_STATUS_LABELS[status] || status || "Unknown";
  const variant = PAYMENT_STATUS_VARIANTS[status] || "secondary";
  return <Badge variant={variant}>{label}</Badge>;
}

/** Service approval status, also used by the legacy ServiceStatusBadge. */
export function ApprovalStatusBadge({ status }) {
  const label = APPROVAL_STATUS_LABELS[status] || status || "Pending review";
  const variant = APPROVAL_STATUS_VARIANTS[status] || "secondary";
  return <Badge variant={variant}>{label}</Badge>;
}
