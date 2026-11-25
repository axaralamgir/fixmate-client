import { BadgeCheck, HeartHandshake, LockKeyhole } from "lucide-react";

import ButtonLink from "@/components/shared/button-link";
import SectionHeading from "@/components/shared/section-heading";
import CategoryGrid from "@/components/home/category-grid";
import HowItWorks from "@/components/home/how-it-works";

export const metadata = {
  title: "How it works",
  description:
    "Learn how FixMate connects customers with approved repair technicians, tracks every job and keeps payments secure.",
};

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Approved listings only",
    description:
      "Public service pages show only listings that are approved and currently available.",
  },
  {
    icon: LockKeyhole,
    title: "Server-side roles",
    description:
      "Requests, dashboards and future payment steps are authorized on the server, never by the browser.",
  },
  {
    icon: HeartHandshake,
    title: "Human support",
    description:
      "Our team is available during business hours to help with a repair or an account question.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-muted/30">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            About FixMate
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.08] font-extrabold text-balance sm:text-5xl">
            Repair marketplace built around trust
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            FixMate makes it simple to find a technician, understand the price and follow the job
            to completion. We verify listings and keep payment tied to finished work.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/services" className="h-10 px-5">
              Browse services
            </ButtonLink>
            <ButtonLink href="/sign-up" variant="outline" className="h-10 px-5">
              Create an account
            </ButtonLink>
          </div>
        </div>
      </section>

      <HowItWorks />

      <section className="border-y border-border/60 bg-card py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Our commitments"
            title="What makes FixMate different"
            description="A few simple rules keep the marketplace useful for customers and fair for technicians."
            align="center"
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-border bg-background p-5 shadow-xs"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-semibold">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CategoryGrid />
    </>
  );
}
