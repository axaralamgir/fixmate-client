/**
 * Payment records are created in Phase 9, so these helpers tolerate the small
 * field-name differences between list endpoints and future checkout records.
 */
export const paymentServiceTitle = (payment) =>
  payment?.serviceTitle ||
  payment?.bookingTitle ||
  payment?.service?.title ||
  "Repair service";

export const paymentTechnicianName = (payment) =>
  payment?.technicianName || payment?.technician?.name || "—";

export const paymentCustomerName = (payment) =>
  payment?.customerName || payment?.user?.name || "—";

export const paymentAmount = (payment) =>
  Number(payment?.amount ?? payment?.totalAmount ?? payment?.finalAmount ?? 0);

export const paymentTransactionId = (payment) =>
  payment?.transactionId ||
  payment?.paymentIntentId ||
  payment?.stripePaymentIntentId ||
  payment?.reference ||
  "—";

export const paymentDate = (payment) =>
  payment?.paidAt || payment?.createdAt || payment?.updatedAt || null;

export const paymentStatus = (payment) => payment?.paymentStatus || payment?.status || "paid";
