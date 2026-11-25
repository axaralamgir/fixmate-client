"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, CalendarCheck, LayoutDashboard, Wrench } from "lucide-react";

import Logo from "@/components/shared/logo";
import UserMenu from "@/components/shared/user-menu";
import { Badge } from "@/components/ui/badge";
import { ROLE_DASHBOARD, ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const WORKSPACE_LINKS = {
  customer: {
    href: "/dashboard/customer/bookings",
    label: "My bookings",
    icon: CalendarCheck,
  },
  technician: {
    href: "/dashboard/technician/services",
    label: "My services",
    icon: Wrench,
  },
  admin: {
    href: "/dashboard/admin/services",
    label: "Approvals",
    icon: BadgeCheck,
  },
};

export default function DashboardHeader({ user }) {
  const pathname = usePathname();
  const overviewHref = ROLE_DASHBOARD[user.role] || "/dashboard";
  const workspaceLink = WORKSPACE_LINKS[user.role];

  const linkClass = (href) =>
    cn(
      "flex h-16 items-center gap-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
      pathname === href && "text-foreground",
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Logo href="/" />
          <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
          <Badge variant="secondary" className="hidden sm:inline-flex">
            Dashboard
          </Badge>
        </div>

        <nav aria-label="Dashboard navigation" className="hidden items-center gap-1 sm:flex">
          <Link href={overviewHref} aria-current={pathname === overviewHref ? "page" : undefined} className={linkClass(overviewHref)}>
            <LayoutDashboard className="size-4" />
            Overview
          </Link>
          {workspaceLink ? (
            <Link
              href={workspaceLink.href}
              aria-current={pathname.startsWith(workspaceLink.href) ? "page" : undefined}
              className={linkClass(workspaceLink.href)}
            >
              <workspaceLink.icon className="size-4" />
              {workspaceLink.label}
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-right text-xs leading-tight md:block">
            <span className="block font-semibold">{user.name}</span>
            <span className="block text-muted-foreground">{ROLE_LABELS[user.role] || user.role}</span>
          </span>
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
