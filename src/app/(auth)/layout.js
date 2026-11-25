import { ArrowRight, BadgeCheck, CalendarCheck, CreditCard } from "lucide-react";

import Logo from "@/components/shared/logo";

const POINTS = [
  { icon: BadgeCheck, text: "Verified repair professionals" },
  { icon: CalendarCheck, text: "Book a technician in minutes" },
  { icon: CreditCard, text: "Pay only after the job is done" },
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,540px)]">
      <div className="relative hidden overflow-hidden bg-brand-deep p-12 text-white lg:flex lg:flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,oklch(0.623_0.214_259.815/0.45),transparent_45%),radial-gradient(circle_at_80%_85%,oklch(0.828_0.189_84.429/0.18),transparent_40%)]"
        />
        <div className="relative">
          <Logo href="/" variant="light" />
        </div>

        <div className="relative my-auto max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 ring-1 ring-white/15">
            The repair marketplace that keeps its promises
          </span>
          <h2 className="mt-6 font-heading text-4xl leading-tight font-extrabold text-balance">
            Your devices deserve a fix you can trust.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            Join thousands of customers and technicians who use FixMate to manage repairs from
            the first request to the final payment.
          </p>

          <ul className="mt-9 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-highlight ring-1 ring-white/10">
                  <Icon className="size-4.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between text-xs text-white/50">
          <span>© FixMate. All rights reserved.</span>
          <a href="/about" className="inline-flex items-center gap-1 hover:text-white">
            How it works <ArrowRight className="size-3.5" />
          </a>
        </div>
      </div>

      <div className="flex flex-col bg-background">
        <div className="flex items-center justify-between p-6 lg:justify-end">
          <Logo href="/" />
          <span className="text-xs text-muted-foreground lg:hidden">Secure sign in</span>
        </div>

        <main id="main" className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
