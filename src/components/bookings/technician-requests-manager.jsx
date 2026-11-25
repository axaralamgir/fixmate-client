"use client";

import { useCallback, useState } from "react";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";

import DataCollection from "@/components/dashboard/data-collection";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/status-badge";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  acceptTechnicianBooking,
  completeTechnicianBooking,
  getTechnicianBookings,
  rejectTechnicianBooking,
  startTechnicianBooking,
} from "@/lib/booking-api";
import { BOOKING_STATUSES } from "@/lib/constants";
import { bookingAmount, formatDate, formatPrice } from "@/lib/format";

const FILTERS = ["all", ...BOOKING_STATUSES];

const TRANSITION_API = {
  accept: acceptTechnicianBooking,
  reject: rejectTechnicianBooking,
  start: startTechnicianBooking,
  complete: completeTechnicianBooking,
};

const SUCCESS_MESSAGES = {
  accept: "Request accepted. You can now start the job.",
  reject: "Request rejected.",
  start: "Job marked as in progress.",
  complete: "Job completed. The customer can now pay the final amount.",
};

export default function TechnicianRequestsManager({ initialBookings = [] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [finalAmount, setFinalAmount] = useState("");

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

  const runTransition = async (booking, action, body) => {
    if (!booking || busyId) return;

    setBusyId(booking.id);
    try {
      const request = TRANSITION_API[action];
      if (action === "complete") {
        await request(booking.id, body.finalAmount);
      } else {
        await request(booking.id);
      }
      toast.success(SUCCESS_MESSAGES[action]);
    } catch (transitionError) {
      toast.error(transitionError.message || "Could not update this job.");
    } finally {
      setBusyId(null);
      setRejectTarget(null);
      setCompleteTarget(null);
      setFinalAmount("");
      await load(status);
    }
  };

  const confirmComplete = async () => {
    if (!completeTarget) return;

    const amount = Number(finalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a final amount greater than zero.");
      return;
    }

    await runTransition(completeTarget, "complete", { finalAmount: amount });
  };

  const jobActions = (booking) => {
    const busy = busyId === booking.id;
    const spinner = busy ? <Loader2 className="animate-spin" /> : null;
    const sharedProps = { type: "button", size: "sm", disabled: busy };

    if (booking.status === "requested") {
      return (
        <div className="flex flex-wrap justify-end gap-2">
          <Button {...sharedProps} onClick={() => runTransition(booking, "accept")}>
            {spinner}
            Accept
          </Button>
          <Button
            {...sharedProps}
            variant="destructive"
            onClick={() => setRejectTarget(booking)}
          >
            Reject
          </Button>
        </div>
      );
    }

    if (booking.status === "accepted") {
      return (
        <div className="flex justify-end">
          <Button {...sharedProps} onClick={() => runTransition(booking, "start")}>
            {spinner}
            Start job
          </Button>
        </div>
      );
    }

    if (booking.status === "in-progress") {
      return (
        <div className="flex justify-end">
          <Button
            {...sharedProps}
            onClick={() => {
              setFinalAmount(booking.finalAmount ? String(booking.finalAmount) : "");
              setCompleteTarget(booking);
            }}
          >
            Complete
          </Button>
        </div>
      );
    }

    return null;
  };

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
      render: (booking) => (
        <span className="font-semibold text-primary">{formatPrice(bookingAmount(booking))}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      tableOnly: true,
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: jobActions,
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
          Accept requests, start accepted jobs, and complete work after agreeing the final amount.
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
          The server enforces the lifecycle: requested → accepted → in progress → completed.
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
        renderCardFooter={jobActions}
      />

      <AlertDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject this request?</AlertDialogTitle>
            <AlertDialogDescription>
              {rejectTarget
                ? `“${rejectTarget.serviceTitle}” from ${rejectTarget.customerName || "this customer"} will be rejected. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busyId)}>Keep request</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => runTransition(rejectTarget, "reject")}
              disabled={busyId === rejectTarget?.id}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busyId === rejectTarget?.id ? <Loader2 className="animate-spin" /> : null}
              Reject request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setCompleteTarget(null);
            setFinalAmount("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete this job</DialogTitle>
            <DialogDescription>
              Enter the amount the customer owes for{" "}
              {completeTarget?.serviceTitle || "this repair"}. The server stores this as the final amount.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="finalAmount" className="text-sm font-medium">
              Final amount (BDT)
            </label>
            <Input
              id="finalAmount"
              type="number"
              min="0.01"
              step="0.01"
              value={finalAmount}
              onChange={(event) => setFinalAmount(event.target.value)}
              placeholder={
                completeTarget ? String(bookingAmount(completeTarget)) : "Enter amount"
              }
              disabled={Boolean(busyId)}
            />
            <p className="text-xs text-muted-foreground">
              Estimated amount: {completeTarget ? formatPrice(bookingAmount(completeTarget)) : "—"}
            </p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCompleteTarget(null);
                setFinalAmount("");
              }}
              disabled={Boolean(busyId)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={confirmComplete} disabled={Boolean(busyId)}>
              {busyId === completeTarget?.id ? <Loader2 className="animate-spin" /> : null}
              Complete job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
