import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Link styled with the shadcn button variants.
 * Uses a plain <Link> (not Base UI Button) so the element keeps real link semantics.
 */
export default function ButtonLink({
  href,
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}
