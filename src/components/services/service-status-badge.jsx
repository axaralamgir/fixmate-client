import { Badge } from "@/components/ui/badge";

const STATUS_STYLES = {
  pending: { label: "Pending review", variant: "secondary" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export default function ServiceStatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.pending;

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
