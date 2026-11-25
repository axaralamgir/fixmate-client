"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  House,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  UserRound,
  UsersRound,
  Wrench,
} from "lucide-react";

import Logo from "@/components/shared/logo";
import UserMenu from "@/components/shared/user-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DASHBOARD_NAV, ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_ICONS = {
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  House,
  LayoutDashboard,
  Plus,
  UserRound,
  UsersRound,
  Wrench,
};

const initialsFor = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "FM";

function isActive(pathname, href, overviewHref) {
  if (href === overviewHref) return pathname === href;
  if (href === "/") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNav({ user, collapsed = false, onNavigate }) {
  const pathname = usePathname();
  const overviewHref = user.role === "admin" ? "/dashboard/admin" : `/dashboard/${user.role}`;
  const links = DASHBOARD_NAV[user.role] ?? DASHBOARD_NAV.customer;

  return (
    <nav aria-label="Dashboard navigation" className="flex flex-1 flex-col gap-1">
      {links.map((link) => {
        const Icon = NAV_ICONS[link.icon] ?? LayoutDashboard;
        const active = isActive(pathname, link.href, overviewHref);

        return (
          <Link
            key={link.href}
            href={link.href}
            title={collapsed ? link.label : undefined}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              collapsed && "justify-center px-2",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className={cn("truncate", collapsed && "sr-only")}>{link.label}</span>
            {link.external && !collapsed ? (
              <span className="ml-auto text-[10px] tracking-wide text-muted-foreground uppercase">
                Site
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarIdentity({ user, collapsed }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-t border-border/70 px-3 py-4",
        collapsed && "justify-center px-2",
      )}
    >
      <Avatar size="sm">
        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {initialsFor(user.name)}
        </AvatarFallback>
      </Avatar>
      {!collapsed ? (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {ROLE_LABELS[user.role] || user.role}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function DashboardShell({ user, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border/70 bg-background transition-[width] duration-200 lg:flex",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-border/70 px-4",
            collapsed && "justify-center px-2",
          )}
        >
          <Logo href="/" showWordmark={!collapsed} />
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav user={user} collapsed={collapsed} />
        </div>

        <SidebarIdentity user={user} collapsed={collapsed} />
        <div className={cn("flex border-t border-border/70 p-2", collapsed && "justify-center")}>
          <Button
            type="button"
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            {!collapsed ? <span>Collapse</span> : null}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
          <div className="container-page flex h-16 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation"
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu />
                </Button>
                <SheetContent side="left" className="w-72 gap-0 p-0 lg:hidden">
                  <SheetHeader className="border-b border-border/70 pr-12">
                    <SheetTitle>Dashboard menu</SheetTitle>
                    <SheetDescription>Navigate your FixMate workspace.</SheetDescription>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto p-3">
                    <SidebarNav user={user} onNavigate={() => setMobileOpen(false)} />
                  </div>
                  <SidebarIdentity user={user} collapsed={false} />
                </SheetContent>
              </Sheet>

              <Link
                href="/"
                className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <House className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
              <Badge variant="secondary" className="hidden sm:inline-flex">
                Dashboard
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-right text-xs leading-tight md:block">
                <span className="block font-semibold">{user.name}</span>
                <span className="block text-muted-foreground">
                  {ROLE_LABELS[user.role] || user.role}
                </span>
              </span>
              <UserMenu user={user} />
            </div>
          </div>
        </header>

        <main id="main" className="container-page flex-1 py-10">
          {children}
        </main>

        <footer className="border-t border-border/70 py-5 text-center text-xs text-muted-foreground">
          FixMate · Secure, role-protected workspace
        </footer>
      </div>
    </div>
  );
}
