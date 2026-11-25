import ButtonLink from "@/components/shared/button-link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Compact metric tile shared by every dashboard overview and manager. */
export default function StatCard({
  label,
  value,
  icon: Icon,
  href,
  actionLabel = "View details",
  className,
}) {
  return (
    <Card className={cn("gap-2 p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        {Icon ? (
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="font-heading text-2xl font-bold">{value}</p>
      {href ? (
        <ButtonLink href={href} variant="link" size="sm" className="h-auto self-start px-0">
          {actionLabel}
        </ButtonLink>
      ) : null}
    </Card>
  );
}
