import { CalendarCheck, ClipboardList, CreditCard } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Customer dashboard" };
export const instant = false;

const NEXT_STEPS = [
  {
    icon: ClipboardList,
    title: "Browse approved services",
    description: "Compare verified technicians by category, price and service area.",
    phase: "4",
  },
  {
    icon: CalendarCheck,
    title: "Track your repair requests",
    description: "Follow each booking from request to completion in one place.",
    phase: "6",
  },
  {
    icon: CreditCard,
    title: "Pay securely after completion",
    description: "Review the final amount and complete payment once the job is done.",
    phase: "8",
  },
];

export default async function CustomerDashboard() {
  const session = await requireRole("customer");
  const firstName = session.user.name.split(/\s+/)[0];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Customer workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Hello, {firstName} 👋</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Your account is ready. FixMate keeps every repair request, technician and payment in one
          secure place — and this page is already protected by your server-side session.
        </p>
      </div>

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">What comes next</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          These tools are being built in the upcoming phases.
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
