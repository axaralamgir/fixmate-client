import { BadgeCheck, ClipboardList, CreditCard, ShieldCheck, UsersRound } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import StatCard from "@/components/dashboard/stat-card";
import { formatPrice } from "@/lib/format";
import { getAdminServices } from "@/lib/managed-services";
import { getAdminPaymentsPayload } from "@/lib/managed-payments";
import { getManagedUsersPayload } from "@/lib/managed-users";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Admin dashboard" };
export const instant = false;

const QUICK_LINKS = [
  {
    icon: BadgeCheck,
    title: "Moderate service listings",
    description: "Approve or reject technician services before customers can see them.",
    phase: "5",
    href: "/dashboard/admin/services",
    actionLabel: "Review services",
  },
  {
    icon: UsersRound,
    title: "Manage users",
    description: "Review accounts and change roles. Your own role stays locked.",
    phase: "7",
    href: "/dashboard/admin/users",
    actionLabel: "Manage users",
  },
  {
    icon: ClipboardList,
    title: "Monitor all bookings",
    description: "Read-only oversight of repair requests across every technician.",
    phase: "7",
    href: "/dashboard/admin/bookings",
    actionLabel: "View bookings",
  },
  {
    icon: CreditCard,
    title: "Review transactions",
    description: "Read-only visibility into payments and platform revenue.",
    phase: "7",
    href: "/dashboard/admin/transactions",
    actionLabel: "Transactions",
  },
];

export default async function AdminDashboard() {
  const session = await requireRole("admin");
  const [usersPayload, services, paymentsPayload] = await Promise.all([
    getManagedUsersPayload(),
    getAdminServices("pending"),
    getAdminPaymentsPayload(),
  ]);
  const firstName = session.user.name.split(/\s+/)[0];
  const users = Array.isArray(usersPayload.data) ? usersPayload.data : [];
  const totalUsers = Number.isFinite(usersPayload.count) ? usersPayload.count : users.length;
  const technicians = users.filter((user) => user.role === "technician").length;
  const totalRevenue = Number(paymentsPayload.totalRevenue) || 0;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Administrator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Welcome, {firstName}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          This account can only be created through the admin seed script — public signup cannot
          grant administrator access. Customers and technicians are redirected away from this page.
        </p>
      </div>

      <section aria-label="Platform summary">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total users"
            value={totalUsers}
            icon={UsersRound}
            href="/dashboard/admin/users"
            actionLabel="Manage users"
          />
          <StatCard
            label="Technicians"
            value={technicians}
            icon={ShieldCheck}
            href="/dashboard/admin/users"
            actionLabel="View roles"
          />
          <StatCard
            label="Pending services"
            value={services.length}
            icon={BadgeCheck}
            href="/dashboard/admin/services"
            actionLabel="Review"
          />
          <StatCard
            label="Total revenue"
            value={formatPrice(totalRevenue)}
            icon={CreditCard}
            href="/dashboard/admin/transactions"
            actionLabel="Transactions"
          />
        </div>
      </section>

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">Admin controls</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Service moderation is live; pending listings are reviewed first.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_LINKS.map((link) => (
            <RoadmapCard key={link.title} {...link} />
          ))}
        </div>
      </section>
    </div>
  );
}
