"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Check, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";

import ServiceStatusBadge from "@/components/services/service-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, serviceImage } from "@/lib/format";
import { getAdminServices, setServiceApproval } from "@/lib/service-api";

const FILTERS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

export default function AdminServiceReview({ initialServices = [], initialStatus = "pending" }) {
  const [status, setStatus] = useState(initialStatus);
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async (nextStatus) => {
    setLoading(true);
    try {
      const data = await getAdminServices(nextStatus);
      setServices(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load service listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  const review = async (service, approvalStatus) => {
    setBusyId(service.id);
    try {
      await setServiceApproval(service.id, approvalStatus);
      toast.success(approvalStatus === "approved" ? "Service approved." : "Service rejected.");
      await load(status);
    } catch (reviewError) {
      toast.error(reviewError.message || "Could not update this service.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Administrator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Service approvals</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Review technician listings before customers can see them. Pending items are always
          prioritized.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          {services.length} {status === "all" ? "total" : status} service
          {services.length === 1 ? "" : "s"}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by approval status">
          {FILTERS.map((filter) => {
            const active = status === filter.value;
            return (
              <Button
                key={filter.value}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => {
                  setStatus(filter.value);
                  void load(filter.value);
                }}
                aria-pressed={active}
              >
                {filter.label}
              </Button>
            );
          })}
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading service listings...
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="font-heading text-lg font-semibold">Nothing to review</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No services match this filter right now.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service) => (
            <article key={service.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:aspect-auto sm:size-28">
                  <Image
                    src={serviceImage(service)}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 112px, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ServiceStatusBadge status={service.approvalStatus} />
                    <Badge variant="outline">{service.category}</Badge>
                    <Badge variant={service.isAvailable ? "outline" : "secondary"}>
                      {service.isAvailable ? "Available" : "Hidden"}
                    </Badge>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-semibold">{service.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                  <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                    <p>
                      <span className="font-medium text-foreground">Technician:</span>{" "}
                      {service.technicianName}
                    </p>
                    <p>
                      <span className="font-medium text-foreground">Email:</span>{" "}
                      {service.technicianEmail}
                    </p>
                    <p>
                      <span className="font-medium text-foreground">Price:</span>{" "}
                      {formatPrice(service.basePrice)}
                    </p>
                    <p>
                      <span className="font-medium text-foreground">Mode:</span>{" "}
                      {service.serviceMode} · {service.serviceArea}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => review(service, "rejected")}
                  disabled={busyId === service.id}
                >
                  {busyId === service.id ? <Loader2 className="animate-spin" /> : <X />}
                  Reject
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => review(service, "approved")}
                  disabled={busyId === service.id}
                >
                  {busyId === service.id ? <Loader2 className="animate-spin" /> : <Check />}
                  Approve
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
