import { BadgeCheck, ClipboardList, ShieldCheck } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Admin dashboard" };
export const instant = false;

const NEXT_STEPS = [
  {
    icon: BadgeCheck,
    title: "Moderate service listings",
    description: "Approve or reject technician services before customers can see them.",
    phase: "5",
    href: "/dashboard/admin/services",
    actionLabel: "Review services",
  },
  {
    icon: ClipboardList,
    title: "Monitor all bookings",
    description: "Oversee job activity and intervene when a repair needs attention.",
    phase: "7",
  },
  {
    icon: ShieldCheck,
    title: "Review transactions",
    description: "Read-only visibility into completed payments and platform activity.",
    phase: "8",
  },
];

export default async function AdminDashboard() {
  const session = await requireRole("admin");
  const firstName = session.user.name.split(/\s+/)[0];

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

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">Admin controls</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Service moderation is live; pending listings are reviewed first.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {NEXT_STEPS.map((step) => (
            <RoadmapCard key={step.title} {...step} />
          ))}
        </div>
      </section>
    </div>
  );
}
