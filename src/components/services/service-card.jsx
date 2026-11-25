import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Wrench } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice, serviceImage } from "@/lib/format";

export default function ServiceCard({ service, priority = false }) {
  return (
    <Link
      href={`/services/${service.id}`}
      aria-label={`View details for ${service.title}`}
      className="group block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Card className="h-full pt-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-brand/10 group-hover:ring-primary/30">
        <div className="relative aspect-[8/5] overflow-hidden bg-muted">
          <Image
            src={serviceImage(service)}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 bg-background/90 text-foreground shadow-xs backdrop-blur-sm"
          >
            {service.category}
          </Badge>
          <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs backdrop-blur-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </div>

        <CardHeader className="gap-1.5">
          <CardTitle className="line-clamp-2 text-base">{service.title}</CardTitle>
          <CardDescription className="line-clamp-2 min-h-[2.5rem]">
            {service.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-auto space-y-1.5 pt-0 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <Clock3 className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            {service.estimatedDuration}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            {service.serviceArea}
          </p>
          <p className="flex items-center gap-2">
            <Wrench className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            {service.serviceMode}
          </p>
        </CardContent>

        <CardFooter className="items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Starting at
            </p>
            <p className="mt-0.5 font-heading text-lg font-bold text-primary">
              {formatPrice(service.basePrice)}
            </p>
          </div>
          <div className="max-w-[45%] text-right">
            <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Technician
            </p>
            <p className="mt-0.5 truncate text-xs font-medium">{service.technicianName}</p>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
