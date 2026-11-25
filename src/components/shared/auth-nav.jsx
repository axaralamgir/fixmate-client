"use client";

import { ArrowRight, LayoutDashboard, LogOut } from "lucide-react";

import UserMenu from "@/components/shared/user-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";

import ButtonLink from "./button-link";

function NavSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <Skeleton className="h-9 w-24 rounded-lg" />
      <Skeleton className="size-9 rounded-full" />
    </div>
  );
}

export function AuthNav() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <NavSkeleton />;
  }

  if (!session) {
    return (
      <div className="hidden items-center gap-2 md:flex">
        <ButtonLink variant="ghost" className="h-9 px-3" href="/sign-in">
          Sign in
        </ButtonLink>
        <ButtonLink className="h-9 px-4" href="/sign-up">
          Get started
          <ArrowRight data-icon="inline-end" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-1.5 md:flex">
      <ButtonLink variant="ghost" className="h-9 px-3" href="/dashboard">
        <LayoutDashboard />
        Dashboard
      </ButtonLink>
      <UserMenu user={session.user} showName />
    </div>
  );
}

export function AuthNavMobile({ onNavigate }) {
  const { data: session, isPending } = authClient.useSession();
  const { signOut, signingOut } = useSignOut();

  if (isPending) {
    return <Skeleton className="h-10 w-full rounded-lg" aria-hidden="true" />;
  }

  if (!session) {
    return (
      <>
        <ButtonLink className="h-10" href="/sign-up" onClick={onNavigate}>
          Get started
        </ButtonLink>
        <ButtonLink variant="outline" className="h-10" href="/sign-in" onClick={onNavigate}>
          Sign in
        </ButtonLink>
      </>
    );
  }

  return (
    <>
      <ButtonLink className="h-10" href="/dashboard" onClick={onNavigate}>
        <LayoutDashboard />
        Go to dashboard
      </ButtonLink>
      <Button
        variant="outline"
        className="h-10"
        onClick={signOut}
        disabled={signingOut}
      >
        <LogOut />
        {signingOut ? "Signing out..." : "Sign out"}
      </Button>
    </>
  );
}
