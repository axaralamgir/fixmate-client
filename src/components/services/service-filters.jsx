import Link from "next/link";
import { Search, X } from "lucide-react";

import CategoryIcon from "@/components/shared/category-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  SERVICE_SORT_OPTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

function buildHref({ category, mode, query, sort }) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (mode) params.set("mode", mode);
  if (query) params.set("q", query);
  if (sort && sort !== "newest") params.set("sort", sort);
  const search = params.toString();
  return `/services${search ? `?${search}` : ""}`;
}

export default function ServiceFilters({
  category = "",
  mode = "",
  query = "",
  sort = "newest",
}) {
  const hasFilters = Boolean(category || mode || query || sort !== "newest");

  return (
    <section
      aria-label="Filter services"
      className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
    >
      <form
        action="/services"
        method="get"
        className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]"
      >
        {category ? <input type="hidden" name="category" value={category} /> : null}

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search by title, category or technician"
            aria-label="Search services"
            className="h-10 pl-9"
          />
        </div>

        <select
          name="mode"
          defaultValue={mode}
          aria-label="Service mode"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">All service modes</option>
          {SERVICE_MODES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          name="sort"
          defaultValue={sort}
          aria-label="Sort services"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {SERVICE_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <Button type="submit" className="h-10 px-4">
          Apply filters
        </Button>
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
        <Link
          href={buildHref({ category: "", mode, query, sort })}
          aria-current={!category ? "true" : undefined}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            !category
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          All categories
        </Link>
        {SERVICE_CATEGORIES.map((item) => {
          const active = category === item;
          return (
            <Link
              key={item}
              href={buildHref({ category: item, mode, query, sort })}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <CategoryIcon category={item} className="size-3.5" />
              {item}
            </Link>
          );
        })}

        {hasFilters ? (
          <Link
            href="/services"
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear all
          </Link>
        ) : null}
      </div>
    </section>
  );
}
