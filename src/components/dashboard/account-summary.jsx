import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS } from "@/lib/constants";

export default function AccountSummary({ user }) {
  const fields = [
    { label: "Full name", value: user.name },
    { label: "Email address", value: user.email },
    { label: "Account type", value: ROLE_LABELS[user.role] || user.role },
    {
      label: "Member since",
      value: user.createdAt
        ? new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }).format(new Date(user.createdAt))
        : "—",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-semibold">Account details</h2>
        <Badge variant="secondary">Verified session</Badge>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className="min-w-0">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {field.label}
            </dt>
            <dd className="mt-1 truncate text-sm font-medium">{field.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
