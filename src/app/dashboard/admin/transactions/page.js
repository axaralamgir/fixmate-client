import AdminTransactionsManager from "@/components/dashboard/admin-transactions-manager";
import { getAdminPaymentsPayload } from "@/lib/managed-payments";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Transactions" };
export const instant = false;

export default async function AdminTransactionsPage() {
  await requireRole("admin", { redirectTo: "/dashboard/admin/transactions" });
  const payload = await getAdminPaymentsPayload();
  const payments = Array.isArray(payload.data) ? payload.data : [];

  return (
    <AdminTransactionsManager
      initialPayments={payments}
      totalRevenue={Number(payload.totalRevenue) || 0}
    />
  );
}
