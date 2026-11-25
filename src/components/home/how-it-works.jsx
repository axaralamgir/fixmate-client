import { CalendarCheck, CreditCard, SearchCheck, Wrench } from "lucide-react";

import SectionHeading from "@/components/shared/section-heading";

const STEPS = [
  {
    icon: SearchCheck,
    title: "Browse approved services",
    description: "Compare clear prices, service modes and areas from listings FixMate has approved.",
  },
  {
    icon: CalendarCheck,
    title: "Request your repair",
    description: "Customer accounts can request a repair in a few clicks and share the problem.",
  },
  {
    icon: Wrench,
    title: "Technician gets to work",
    description: "Track the job from acceptance through the visit and the final repair check.",
  },
  {
    icon: CreditCard,
    title: "Pay after completion",
    description: "Review the finished work, then complete payment securely inside FixMate.",
  },
];

export default function HowItWorks() {
  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading
        eyebrow="How FixMate works"
        title="Four steps from breakdown to fixed"
        description="A simple, transparent flow designed to keep you informed at every stage."
        align="center"
      />

      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="relative rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-5 text-[11px] font-semibold tracking-[0.12em] text-primary uppercase">
                Step {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-1 font-heading text-base font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
