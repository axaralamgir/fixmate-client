import { BadgeCheck, CreditCard, ShieldCheck, Sparkles } from "lucide-react";

const TRUST_POINTS = [
  {
    icon: BadgeCheck,
    title: "Verified technicians",
    description: "Every listing is reviewed by FixMate before it reaches the directory.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent pricing",
    description: "Starting prices are shown up front, with no hidden booking fees.",
  },
  {
    icon: CreditCard,
    title: "Pay after completion",
    description: "You review the finished repair before any payment is collected.",
  },
];

export default function TrustSection({ stats }) {
  return (
    <section className="border-y border-brand-deep/20 bg-brand-deep text-white">
      <div className="container-page py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-highlight uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Why FixMate
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-balance sm:text-3xl">
            Repairs with accountability built in
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
            We keep the important details visible — who is fixing it, what it costs and where
            every job stands.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <dl className="grid grid-cols-3 gap-3">
            {[
              { label: "Approved services", value: stats.serviceCount },
              { label: "Categories", value: stats.categoryCount },
              { label: "Listed technicians", value: stats.technicianCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-white/8 p-4 text-center"
              >
                <dt className="text-xs text-white/60">{stat.label}</dt>
                <dd className="mt-1 font-heading text-2xl font-bold text-highlight sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-highlight/15 text-highlight">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold">{point.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/65">
                    {point.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
