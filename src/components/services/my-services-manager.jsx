"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ServiceStatusBadge from "@/components/services/service-status-badge";
import ButtonLink from "@/components/shared/button-link";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, serviceImage } from "@/lib/format";
import { deleteService, getMyServices, setServiceAvailability } from "@/lib/service-api";

export default function MyServicesManager({ initialServices = [] }) {
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getMyServices();
      setServices(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load your services.");
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleAvailability = async (service) => {
    setBusyId(service.id);
    try {
      await setServiceAvailability(service.id, !service.isAvailable);
      toast.success(service.isAvailable ? "Service hidden from customers." : "Service is available again.");
      await load();
    } catch (toggleError) {
      toast.error(toggleError.message || "Could not update availability.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteService(deleteTarget.id);
      toast.success("Service deleted.");
      setDeleteTarget(null);
      await load();
    } catch (deleteError) {
      toast.error(deleteError.message || "Could not delete this service.");
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    total: services.length,
    pending: services.filter((service) => service.approvalStatus === "pending").length,
    approved: services.filter((service) => service.approvalStatus === "approved").length,
    available: services.filter((service) => service.isAvailable).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Technician workspace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold">My services</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create listings, track approval and pause a service whenever you need to.
          </p>
        </div>
        <ButtonLink href="/dashboard/technician/services/new" className="h-10">
          <Plus />
          Add service
        </ButtonLink>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Total listings", value: counts.total },
          { label: "Pending review", value: counts.pending },
          { label: "Approved", value: counts.approved },
          { label: "Available", value: counts.available },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {error ? (
        <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading your services...
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="font-heading text-lg font-semibold">No services yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first repair listing to enter the admin approval queue.
          </p>
          <ButtonLink href="/dashboard/technician/services/new" className="mt-5 h-10">
            Add your first service
          </ButtonLink>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {services.map((service) => (
            <article key={service.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex gap-4 p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={serviceImage(service)}
                    alt=""
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ServiceStatusBadge status={service.approvalStatus} />
                    <Badge variant={service.isAvailable ? "outline" : "secondary"}>
                      {service.isAvailable ? "Available" : "Hidden"}
                    </Badge>
                    <Badge variant="outline">{service.category}</Badge>
                  </div>
                  <h2 className="mt-2 truncate font-heading text-base font-semibold">{service.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {service.description}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-primary">
                    {formatPrice(service.basePrice)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-border/70 bg-muted/40 p-3">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => toggleAvailability(service)}
                  disabled={busyId === service.id}
                >
                  {busyId === service.id ? (
                    <Loader2 className="animate-spin" />
                  ) : service.isAvailable ? (
                    <EyeOff />
                  ) : (
                    <Eye />
                  )}
                  {service.isAvailable ? "Hide" : "Show"}
                </Button>
                <ButtonLink
                  href={`/dashboard/technician/services/${service.id}/edit`}
                  variant="outline"
                  size="sm"
                >
                  <Pencil />
                  Edit
                </ButtonLink>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteTarget(service)}
                >
                  <Trash2 />
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `“${deleteTarget.title}” will be removed permanently. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={busyId === deleteTarget?.id}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busyId === deleteTarget?.id ? <Loader2 className="animate-spin" /> : null}
              Delete service
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
