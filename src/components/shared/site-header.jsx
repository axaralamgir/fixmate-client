"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Clock, Menu, PhoneCall, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CONTACT, NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

import ButtonLink from "./button-link";
import Logo from "./logo";

const isActivePath = (pathname, href) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <div className="hidden bg-brand-deep text-white md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-1.5 text-white/85">
            <ShieldCheck className="size-3.5 text-highlight" />
            Verified technicians · Transparent pricing · Secure payments
          </p>
          <div className="flex items-center gap-4 text-white/75">
            <a
              href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <PhoneCall className="size-3.5" />
              {CONTACT.phone}
            </a>
            <span className="h-3 w-px bg-white/20" aria-hidden="true" />
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {CONTACT.hours}
            </span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main navigation" className="hidden h-16 items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-16 items-center px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    active && "text-foreground",
                  )}
                >
                  {link.label}
                  {active ? (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ButtonLink variant="ghost" className="h-9 px-3" href="/sign-in">
              Sign in
            </ButtonLink>
            <ButtonLink className="h-9 px-4" href="/sign-up">
              Get started
              <ArrowRight data-icon="inline-end" />
            </ButtonLink>
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85%] max-w-sm gap-0 p-0">
              <SheetHeader className="border-b px-5 py-4">
                <SheetTitle className="sr-only">Main navigation</SheetTitle>
                <Logo />
              </SheetHeader>

              <nav aria-label="Mobile navigation" className="flex flex-col gap-1 p-4">
                {NAV_LINKS.map((link) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                        active && "bg-muted text-foreground",
                      )}
                    >
                      {link.label}
                      <ArrowRight className="size-4 opacity-50" />
                    </Link>
                  );
                })}
              </nav>

              <SheetFooter className="border-t">
                <ButtonLink className="h-10" href="/sign-up" onClick={close}>
                  Get started
                </ButtonLink>
                <ButtonLink variant="outline" className="h-10" href="/sign-in" onClick={close}>
                  Sign in
                </ButtonLink>
                <p className="pt-2 text-center text-xs text-muted-foreground">
                  Need help?{" "}
                  <a
                    href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {CONTACT.phone}
                  </a>
                </p>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
}
