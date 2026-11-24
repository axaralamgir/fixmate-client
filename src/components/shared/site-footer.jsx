import Link from "next/link";
import { Clock, Mail, MapPin, PhoneCall } from "lucide-react";

import { CONTACT, SERVICE_CATEGORIES, SOCIAL_LINKS } from "@/lib/constants";

import Logo from "./logo";

function FooterHeading({ children }) {
  return (
    <h2 className="font-heading text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">
      {children}
    </h2>
  );
}

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-brand-deep text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
        <div>
          <Logo variant="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            FixMate connects you with verified repair technicians for phones, laptops and home
            appliances — booked in minutes, paid securely after the job is done.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-white/70 ring-1 ring-white/10 transition-colors hover:bg-white/15 hover:text-white"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer navigation">
          <FooterHeading>Company</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { href: "/", label: "Home" },
              { href: "/services", label: "Browse services" },
              { href: "/about", label: "How it works" },
              { href: "/sign-in", label: "Sign in" },
              { href: "/sign-up", label: "Create account" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Service categories">
          <FooterHeading>Categories</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm">
            {SERVICE_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <FooterHeading>Contact</FooterHeading>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-highlight" />
              <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-white">
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <PhoneCall className="mt-0.5 size-4 shrink-0 text-highlight" />
              <a
                href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
                className="transition-colors hover:text-white"
              >
                {CONTACT.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-highlight" />
              {CONTACT.area}
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-highlight" />
              {CONTACT.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© FixMate. All rights reserved.</p>
          <p>Repairs, simplified — from request to payment.</p>
        </div>
      </div>
    </footer>
  );
}
