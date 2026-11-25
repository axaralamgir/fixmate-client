import { ClipboardList, Plus, Wrench } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import StatCard from "@/components/dashboard/stat-card";
import { getTechnicianBookings } from "@/lib/managed-bookings";
import { getTechnicianServices } from "@/lib/managed-services";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Technician dashboard" };
export const instant = false;

const QUICK_LINKS = [
  {
    icon: Wrench,
    title: "Manage your services",
    description: "Edit listings, toggle availability and track admin approval status.",
    phase: "5",
    href: "/dashboard/technician/services",
    actionLabel: "My services",
  },
  {
    icon: Plus,
    title: "Publish a new service",
    description: "Add photos, transparent pricing, service modes and your service area.",
    phase: "5",
    href: "/dashboard/technician/services/new",
    actionLabel: "Add service",
  },
  {
    icon: ClipboardList,
    title: "Review incoming jobs",
    description: "See every assignment and its status. Job actions arrive with Phase 8.",
    phase: "7",
    href: "/dashboard/technician/requests",
    actionLabel: "Manage requests",
  },
];

export default async function TechnicianDashboard() {
  const session = await requireRole("technician");
  const [services, bookings] = await Promise.all([
    getTechnicianServices(),
    getTechnicianBookings(),
  ]);
  const firstName = session.user.name.split(/\s+/)[0];

  const approved = services.filter((service) => service.approvalStatus === "approved").length;
  const pendingRequests = bookings.filter((booking) => booking.status === "requested").length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Technician workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Ready to fix, {firstName}?</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Your technician account is active. Customer roles cannot reach this page — every check
          happens on the server before any content is rendered.
        </p>
      </div>

      <section aria-label="Service and request summary">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Total services"
            value={services.length}
            icon={Wrench}
            href="/dashboard/technician/services"
            actionLabel="View services"
          />
          <StatCard
            label="Approved services"
            value={approved}
            icon={Plus}
            href="/dashboard/technician/services"
            actionLabel="View approved"
          />
          <StatCard
            label="Pending requests"
            value={pendingRequests}
            icon={ClipboardList}
            href="/dashboard/technician/requests"
            actionLabel="Review requests"
          />
        </div>
      </section>

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">Your toolkit</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Service management is live. New listings wait for admin approval before going public.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <RoadmapCard key={link.title} {...link} />
          ))}
        </div>
      </section>
    </div>
  );
}
