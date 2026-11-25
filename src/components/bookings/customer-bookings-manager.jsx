"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { CalendarDays, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/button-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cancelMyBooking, getMyBookings } from "@/lib/booking-api";
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { formatPrice, serviceImage } from "@/lib/format";

const statusVariant = (status) => {
  if (status === "accepted" || status === "in-progress") return "default";
  if (status === "rejected") return "destructive";
  if (status === "completed") return "outline";
  return "secondary";
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function CustomerBookingsManager({ initialBookings = [] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getMyBookings();
      setBookings(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  const confirmCancel = async () => {
    if (!cancelTarget) return;

    setBusyId(cancelTarget.id);
    try {
      await cancelMyBooking(cancelTarget.id);
      toast.success("Repair request cancelled.");
      setCancelTarget(null);
      await load();
    } catch (cancelError) {
      toast.error(cancelError.message || "Could not cancel this request.");
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    total: bookings.length,
    requested: bookings.filter((booking) => booking.status === "requested").length,
    active: bookings.filter((booking) =>
      ["requested", "accepted", "in-progress"].includes(booking.status),
    ).length,
    completed: bookings.filter((booking) => booking.status === "completed").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Customer workspace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold">My bookings</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review your repair requests and cancel one while it is still awaiting acceptance.
          </p>
        </div>
        <ButtonLink href="/services" className="h-10">
          <Plus />
          New request
        </ButtonLink>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Total requests", value: counts.total },
          { label: "Awaiting acceptance", value: counts.requested },
          { label: "Active", value: counts.active },
          { label: "Completed", value: counts.completed },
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
          Refreshing your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <CalendarDays className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-lg font-semibold">No repair requests yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse approved services and send your first request.
          </p>
          <ButtonLink href="/services" className="mt-5 h-10">
            Browse services
          </ButtonLink>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {bookings.map((booking) => (
            <article key={booking.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex gap-4 p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={serviceImage({
                      image: booking.serviceImage,
                      category: booking.serviceCategory,
                    })}
                    alt=""
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(booking.status)}>
                      {BOOKING_STATUS_LABELS[booking.status] || booking.status}
                    </Badge>
                    <Badge variant="outline">
                      {PAYMENT_STATUS_LABELS[booking.paymentStatus] || booking.paymentStatus}
                    </Badge>
                    <Badge variant="secondary">{booking.serviceCategory}</Badge>
                  </div>
                  <h2 className="mt-2 truncate font-heading text-base font-semibold">
                    {booking.serviceTitle}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.technicianName} · {booking.serviceMode}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {formatPrice(booking.amount)}
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 border-t border-border/70 bg-muted/40 px-4 py-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Preferred date</dt>
                  <dd className="font-medium">{formatDate(booking.preferredDate)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Requested on</dt>
                  <dd className="font-medium">{formatDate(booking.createdAt)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Your address</dt>
                  <dd className="font-medium">{booking.customerAddress}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Problem</dt>
                  <dd className="line-clamp-2 text-muted-foreground">
                    {booking.problemDescription}
                  </dd>
                </div>
              </dl>

              {booking.status === "requested" ? (
                <div className="flex justify-end border-t border-border/70 p-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setCancelTarget(booking)}
                    disabled={busyId === booking.id}
                  >
                    {busyId === booking.id ? <Loader2 className="animate-spin" /> : null}
                    Cancel request
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this repair request?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget
                ? `“${cancelTarget.serviceTitle}” will be cancelled. You can send a new request later if the service is still available.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep request</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancel}
              disabled={busyId === cancelTarget?.id}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busyId === cancelTarget?.id ? <Loader2 className="animate-spin" /> : null}
              Cancel request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
