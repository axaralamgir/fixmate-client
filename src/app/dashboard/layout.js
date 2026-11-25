import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireSession } from "@/lib/session";

// The dashboard reads the session from the request, so it intentionally
// blocks on the server instead of prerendering a user-specific shell.
export const instant = false;

export default async function DashboardLayout({ children }) {
  const session = await requireSession();

  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}
