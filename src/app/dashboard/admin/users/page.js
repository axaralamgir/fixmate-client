import AdminUsersManager from "@/components/dashboard/admin-users-manager";
import { getManagedUsers } from "@/lib/managed-users";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage users" };
export const instant = false;

export default async function AdminUsersPage() {
  const session = await requireRole("admin", { redirectTo: "/dashboard/admin/users" });
  const users = await getManagedUsers();

  return <AdminUsersManager initialUsers={users} currentUserId={session.user.id} />;
}
