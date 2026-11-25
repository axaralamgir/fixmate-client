import DashboardHeader from "@/components/dashboard/dashboard-header";
import { requireSession } from "@/lib/session";

// The dashboard reads the session from the request, so it intentionally
// blocks on the server instead of prerendering a user-specific shell.
export const instant = false;

export default async function DashboardLayout({ children }) {
  const session = await requireSession();

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <DashboardHeader user={session.user} />
      <main id="main" className="container-page flex-1 py-10">
        {children}
      </main>
      <footer className="border-t border-border/70 py-5 text-center text-xs text-muted-foreground">
        FixMate · Secure, role-protected workspace
      </footer>
    </div>
  );
}
