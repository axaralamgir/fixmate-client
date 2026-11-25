import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export default function RoadmapCard({ icon: Icon, title, description, phase }) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <Badge variant="outline">Phase {phase}</Badge>
      </div>
      <h3 className="mt-4 font-heading text-base font-semibold">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
        Coming soon <ArrowUpRight className="size-3.5" />
      </span>
    </div>
  );
}
