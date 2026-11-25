import Link from "next/link";
import { CircleX } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shared fallback UI for route and global error boundaries. */
export default function ErrorContent({
  error,
  onRetry,
  title = "Something went wrong",
  description = "We couldn't load this page. Try again, or return home and browse services from there.",
}) {
  const digest = error && typeof error === "object" ? error.digest : null;

  return (
    <main id="main" className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="max-w-lg text-center" aria-live="polite">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <CircleX className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-destructive uppercase">
          Unexpected error
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-balance sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
        {digest ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Reference: <code className="font-mono">{String(digest)}</code>
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {onRetry ? (
            <button type="button" onClick={onRetry} className={cn(buttonVariants(), "h-10 px-5")}>
              Try again
            </button>
          ) : null}
          <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-5")}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
