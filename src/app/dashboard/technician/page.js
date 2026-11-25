import { BadgeCheck, ClipboardList, Wrench } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Technician dashboard" };
export const instant = false;

const NEXT_STEPS = [
  {
    icon: Wrench,
    title: "Publish your services",
    description: "Create detailed listings with photos, pricing and service areas.",
    phase: "5",
  },
  {
    icon: BadgeCheck,
    title: "Get admin approval",
    description: "Only approved services appear in customer search results.",
    phase: "5",
  },
  {
    icon: ClipboardList,
    title: "Manage incoming jobs",
    description: "Accept requests, update progress and set the final repair amount.",
    phase: "7",
  },
];

export default async function TechnicianDashboard() {
  const session = await requireRole("technician");
  const firstName = session.user.name.split(/\s+/)[0];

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

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">Your toolkit is on the way</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Service management and approval are added in the next phases.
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
