import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import CategoryIcon from "@/components/shared/category-icon";
import SectionHeading from "@/components/shared/section-heading";
import { SERVICE_CATEGORIES } from "@/lib/constants";

export default function CategoryGrid({ counts = {} }) {
  return (
    <section className="border-t border-border/60 bg-muted/30 py-16 sm:py-20">
      <div className="container-page">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Repair categories"
            title="Pick what needs fixing"
            description="From cracked screens to home wiring, start with the category that matches your repair."
          />
        </div>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => {
            const count = counts[category] ?? 0;
            return (
              <Link
                key={category}
                href={`/services?category=${encodeURIComponent(category)}`}
                className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <CategoryIcon category={category} className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{category}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {count} available {count === 1 ? "service" : "services"}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
