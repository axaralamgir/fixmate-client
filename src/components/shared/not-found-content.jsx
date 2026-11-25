import { Compass } from "lucide-react";

import ButtonLink from "@/components/shared/button-link";

export default function NotFoundContent({
  title = "We couldn't find that page",
  description = "The link may be outdated, or the service you're looking for is no longer available.",
}) {
  return (
    <section className="container-page flex min-h-[60vh] items-center justify-center py-20">
      <div className="max-w-lg text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Compass className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          404 · Page not found
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-balance sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" className="h-10 px-5">
            Back to home
          </ButtonLink>
          <ButtonLink href="/services" variant="outline" className="h-10 px-5">
            Browse services
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
