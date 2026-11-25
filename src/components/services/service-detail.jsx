import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Clock3,
  Headphones,
  MapPin,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import ButtonLink from "@/components/shared/button-link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CONTACT } from "@/lib/constants";
import { formatPrice, serviceImage } from "@/lib/format";

const META = [
  { icon: Clock3, label: "Estimated duration" },
  { icon: MapPin, label: "Service area" },
  { icon: Wrench, label: "Service mode" },
];

export default function ServiceDetail({ service, user }) {
  const isCustomer = user?.role === "customer";
  const requestPath = `/services/${encodeURIComponent(service.id)}/request`;
  const signInPath = `/sign-in?redirectTo=${encodeURIComponent(requestPath)}`;

  return (
    <div className="space-y-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to services
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="relative aspect-[8/5] bg-muted">
            <Image
              src={serviceImage(service)}
              alt={service.title}
              fill
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <Badge className="absolute top-4 left-4 bg-background/90 text-foreground shadow-xs backdrop-blur-sm">
              {service.category}
            </Badge>
          </div>

          <div className="p-5 sm:p-6">
            <h1 className="text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {service.description}
            </p>

            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              {META.map(({ icon: Icon, label }, index) => {
                const value = [
                  service.estimatedDuration,
                  service.serviceArea,
                  service.serviceMode,
                ][index];
                return (
                  <div key={label} className="rounded-xl bg-muted/60 p-3">
                    <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      <Icon className="size-3.5 text-primary" aria-hidden="true" />
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">{value ?? "—"}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardDescription>Starting price</CardDescription>
              <CardTitle className="mt-1 text-3xl font-extrabold text-primary">
                {formatPrice(service.basePrice)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <p className="flex items-center gap-2 text-muted-foreground">
                <BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                Approved by FixMate
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                Pay only after the repair is complete
              </p>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-3">
              {isCustomer ? (
                <ButtonLink href={requestPath} className="h-10 w-full">
                  Request this repair
                </ButtonLink>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-background p-4 text-center">
                  <p className="text-sm font-medium">
                    {user
                      ? "Repair requests are available to customers only."
                      : "Sign in as a customer to request this repair."}
                  </p>
                  {!user ? (
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <ButtonLink href={signInPath} className="h-9">
                        Sign in
                      </ButtonLink>
                      <ButtonLink href="/sign-up" variant="outline" className="h-9">
                        Create account
                      </ButtonLink>
                    </div>
                  ) : null}
                </div>
              )}
              <p className="text-center text-xs text-muted-foreground">
                Need help deciding? Call {CONTACT.phone}.
              </p>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Technician summary</CardTitle>
              <CardDescription>The professional listed for this service.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-base font-bold text-primary">
                  {service.technicianName?.charAt(0) ?? "T"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{service.technicianName}</p>
                  <p className="text-xs text-muted-foreground">
                    {service.serviceArea} · {service.serviceMode}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Headphones className="size-4 text-primary" aria-hidden="true" />
                Support
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Questions about this repair? Email{" "}
              <a
                href={`mailto:${CONTACT.email}`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {CONTACT.email}
              </a>
              . We reply during {CONTACT.hours}.
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
