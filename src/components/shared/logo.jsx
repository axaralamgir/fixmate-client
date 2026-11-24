import Link from "next/link";
import { Wrench } from "lucide-react";

import { cn } from "@/lib/utils";

export function LogoMark({ className, dotRing = "ring-background" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-brand-deep text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-white/10",
        className,
      )}
    >
      <Wrench className="size-[58%]" strokeWidth={2.4} />
      <span
        className={cn(
          "absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-highlight ring-2",
          dotRing,
        )}
      />
    </span>
  );
}

export default function Logo({
  href = "/",
  className,
  variant = "default",
  showWordmark = true,
}) {
  const light = variant === "light";

  return (
    <Link
      href={href}
      aria-label="FixMate home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <LogoMark dotRing={light ? "ring-brand-deep" : "ring-background"} />
      {showWordmark ? (
        <span
          className={cn(
            "font-heading text-lg font-extrabold tracking-tight",
            light ? "text-white" : "text-foreground",
          )}
        >
          Fix
          <span className={light ? "text-highlight" : "text-primary"}>Mate</span>
        </span>
      ) : null}
    </Link>
  );
}
