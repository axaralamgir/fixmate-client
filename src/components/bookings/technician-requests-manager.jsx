"use client";

import { useCallback, useState } from "react";
import { Info } from "lucide-react";

import DataCollection from "@/components/dashboard/data-collection";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTechnicianBookings } from "@/lib/booking-api";
import { BOOKING_STATUSES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";

const FILTERS = ["all", ...BOOKING_STATUSES];

export default function TechnicianRequestsManager({ initialBookings = [] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (nextStatus) => {
    setLoading(true);
    try {
      const data = await getTechnicianBookings(nextStatus);
      setBookings(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load your assigned requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  const columns = [
    {
      key: "serviceTitle",
      label: "Service",
      render: (booking) => (
        <div className="min-w-0">
          <p className="font-semibold">{booking.serviceTitle || "Repair service"}</p>
          <p className="text-xs text-muted-foreground">{booking.serviceCategory || "—"}</p>
        </div>
      ),
    },
    {
      key: "customerName",
      label: "Customer",
      render: (booking) => (
        <div className="min-w-0">
          <p>{booking.customerName || "—"}</p>
          <p className="text-xs text-muted-foreground">{booking.customerAddress || "—"}</p>
        </div>
      ),
    },
    {
      key: "preferredDate",
      label: "Preferred date",
      render: (booking) => formatDate(booking.preferredDate),
    },
    {
      key: "serviceMode",
      label: "Mode / area",
      render: (booking) => (
        <span>
          {booking.serviceMode || "—"} · {booking.serviceArea || "—"}
        </span>
      ),
    },
    {
      key: "problemDescription",
      label: "Issue",
      render: (booking) => (
        <span className="line-clamp-2 max-w-56 text-muted-foreground" title={booking.problemDescription}>
          {booking.problemDescription || "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Job status",
      render: (booking) => <BookingStatusBadge status={booking.status} />,
    },
    {
      key: "paymentStatus",
      label: "Payment",
      render: (booking) => <PaymentStatusBadge status={booking.paymentStatus} />,
    },
    {
      key: "amount",
      label: "Amount",
      render: (booking) => <span className="font-semibold text-primary">{formatPrice(booking.amount)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Technician workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Manage requests</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every request assigned to you, with its latest job and payment status.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const active = status === filter;
            return (
              <Button
                key={filter}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                onClick={() => {
                  setStatus(filter);
                  void load(filter);
                }}
              >
                {filter === "all" ? "All" : filter.replace("-", " ")}
              </Button>
            );
          })}
          <Badge variant="secondary" className="ml-auto capitalize">
            {bookings.length} {bookings.length === 1 ? "request" : "requests"}
          </Badge>
        </div>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          Job status actions arrive with the Phase 8 lifecycle — this list is read-only for now.
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <DataCollection
        columns={columns}
        data={bookings}
        loading={loading}
        emptyTitle="No requests found"
        emptyDescription="No bookings match this filter yet."
        renderCardHeader={(booking) => (
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <p className="font-heading text-base font-semibold">
              {booking.serviceTitle || "Repair service"}
            </p>
            <Badge variant="outline">{booking.serviceCategory || "Service"}</Badge>
          </div>
        )}
      />
    </div>
  );
}
