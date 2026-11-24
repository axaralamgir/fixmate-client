import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

import CategoryIcon from "@/components/shared/category-icon";
import ButtonLink from "@/components/shared/button-link";
import { SERVICE_CATEGORIES } from "@/lib/constants";

const TRUST_POINTS = [
  { icon: BadgeCheck, label: "Verified technicians" },
  { icon: CalendarCheck, label: "Book in minutes" },
  { icon: CreditCard, label: "Pay after completion" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.488_0.217_264.376/0.10),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />

      <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
            <Sparkles className="size-3.5 text-highlight-strong" />
            Trusted repair marketplace
          </span>

          <h1 className="mt-5 text-4xl leading-[1.06] font-extrabold text-balance sm:text-5xl lg:text-6xl">
            Broken appliance?
            <br />
            <span className="relative inline-block text-primary">
              Get it fixed
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1.5 h-1.5 rounded-full bg-highlight/70"
              />
            </span>{" "}
            without the hassle.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Book verified technicians for phones, laptops, air conditioners and home
            appliances. Compare approved services, track every job and pay securely once the
            repair is complete.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink size="lg" className="h-11 px-5 text-sm" href="/services">
              Browse services
              <ArrowRight data-icon="inline-end" />
            </ButtonLink>
            <ButtonLink
              size="lg"
              variant="outline"
              className="h-11 px-5 text-sm"
              href="/about"
            >
              How FixMate works
            </ButtonLink>
          </div>

          <ul className="mt-9 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="font-medium text-foreground/80">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="rounded-2xl bg-card p-5 shadow-xl shadow-brand/10 ring-1 ring-foreground/10 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-heading text-sm font-semibold">Popular categories</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Approved services only
                </p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                {SERVICE_CATEGORIES.length} categories
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {SERVICE_CATEGORIES.slice(0, 4).map((category) => (
                <Link
                  key={category}
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition-colors hover:border-primary/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <CategoryIcon category={category} className="size-4.5" />
                  </span>
                  <span className="text-sm leading-tight font-medium">{category}</span>
                </Link>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-brand-deep px-4 py-3 text-xs leading-relaxed text-white/80">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-highlight" />
              You only pay once the technician marks the job complete.
            </div>
          </div>

          <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-xl bg-background px-3 py-2 text-xs font-medium shadow-lg ring-1 ring-foreground/10 sm:flex">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Wrench className="size-3.5" />
            </span>
            Every job tracked end to end
          </div>
        </div>
      </div>
    </section>
  );
}
