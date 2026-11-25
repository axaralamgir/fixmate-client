"use client";

import { useCallback, useState } from "react";

import DataCollection from "@/components/dashboard/data-collection";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminBookings } from "@/lib/booking-api";
import { BOOKING_STATUSES } from "@/lib/constants";
import { bookingAmount, formatDate, formatPrice } from "@/lib/format";

const FILTERS = ["all", ...BOOKING_STATUSES];

export default function AdminBookingsManager({ initialBookings = [] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (nextStatus) => {
    setLoading(true);
    try {
      const data = await getAdminBookings(nextStatus);
      setBookings(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load bookings.");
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
      render: (booking) => booking.customerName || "—",
    },
    {
      key: "technicianName",
      label: "Technician",
      render: (booking) => booking.technicianName || "—",
    },
    {
      key: "preferredDate",
      label: "Preferred date",
      render: (booking) => formatDate(booking.preferredDate),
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
      render: (booking) => (
        <span className="font-semibold text-primary">{formatPrice(bookingAmount(booking))}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Requested",
      render: (booking) => formatDate(booking.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Administrator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">All bookings</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Read-only oversight of repair requests across the whole platform.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Badge variant="secondary" className="capitalize">
            {status === "all" ? "All" : status.replace("-", " ")}
          </Badge>
          {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by booking status">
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
        </div>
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
        emptyTitle="No bookings found"
        emptyDescription="No bookings match this filter right now."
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
