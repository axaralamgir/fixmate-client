import CustomerPaymentsManager from "@/components/dashboard/customer-payments-manager";
import { getCustomerPayments } from "@/lib/managed-payments";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment history" };
export const instant = false;

export default async function CustomerPaymentsPage() {
  await requireRole("customer", { redirectTo: "/dashboard/customer/payments" });
  const payments = await getCustomerPayments();

  return <CustomerPaymentsManager initialPayments={payments} />;
}
