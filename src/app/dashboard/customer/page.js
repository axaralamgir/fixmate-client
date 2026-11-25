import { CalendarCheck, ClipboardList, CreditCard } from "lucide-react";

import AccountSummary from "@/components/dashboard/account-summary";
import RoadmapCard from "@/components/dashboard/roadmap-card";
import StatCard from "@/components/dashboard/stat-card";
import { ACTIVE_BOOKING_STATUSES } from "@/lib/constants";
import { getCustomerBookings } from "@/lib/managed-bookings";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Customer dashboard" };
export const instant = false;

const NEXT_STEPS = [
  {
    icon: ClipboardList,
    title: "Browse approved services",
    description: "Compare verified technicians by category, price and service area.",
    phase: "4",
    href: "/services",
    actionLabel: "Browse services",
  },
  {
    icon: CalendarCheck,
    title: "Track your repair requests",
    description: "Review your requests and cancel one while it is still awaiting acceptance.",
    phase: "6",
    href: "/dashboard/customer/bookings",
    actionLabel: "View bookings",
  },
  {
    icon: CreditCard,
    title: "Review payment history",
    description: "Completed jobs can be paid here; Stripe checkout arrives in the next phase.",
    phase: "7",
    href: "/dashboard/customer/payments",
    actionLabel: "Payment history",
  },
];

export default async function CustomerDashboard() {
  const session = await requireRole("customer");
  const bookings = await getCustomerBookings();
  const firstName = session.user.name.split(/\s+/)[0];

  const active = bookings.filter((booking) =>
    ACTIVE_BOOKING_STATUSES.includes(booking.status),
  ).length;
  const completed = bookings.filter((booking) => booking.status === "completed").length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Customer workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Hello, {firstName} 👋</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Your repair requests, technicians and payments stay in one secure place — every figure
          below comes from your server-verified account.
        </p>
      </div>

      <section aria-label="Booking summary">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Total requests"
            value={bookings.length}
            icon={ClipboardList}
            href="/dashboard/customer/bookings"
            actionLabel="View all"
          />
          <StatCard
            label="Active jobs"
            value={active}
            icon={CalendarCheck}
            href="/dashboard/customer/bookings"
            actionLabel="Track jobs"
          />
          <StatCard
            label="Completed jobs"
            value={completed}
            icon={CreditCard}
            href="/dashboard/customer/bookings"
            actionLabel="Review"
          />
        </div>
      </section>

      <AccountSummary user={session.user} />

      <section>
        <h2 className="font-heading text-lg font-semibold">What comes next</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Requesting and tracking repairs is ready; payments arrive in a later phase.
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
