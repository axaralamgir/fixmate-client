"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError } from "@/lib/api-client";
import { createBooking } from "@/lib/booking-api";
import { mapBookingFieldErrors, todayISODate, validateBookingForm } from "@/lib/booking-validation";
import { formatPrice, serviceImage } from "@/lib/format";

function FieldError({ id, message }) {
  return message ? (
    <p id={id} className="text-xs font-medium text-destructive">
      {message}
    </p>
  ) : null;
}

export default function RequestRepairForm({ service, sessionUser }) {
  const router = useRouter();
  const today = todayISODate();

  const [form, setForm] = useState({
    phone: sessionUser.phone || "",
    address: sessionUser.area || "",
    preferredDate: "",
    problemDescription: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateBookingForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      await createBooking({
        serviceId: service.id,
        phone: form.phone.trim(),
        address: form.address.trim(),
        preferredDate: form.preferredDate,
        problemDescription: form.problemDescription.trim(),
      });

      toast.success("Repair request sent.");
      router.push("/dashboard/customer/bookings");
      router.refresh();
    } catch (error) {
      const message = error.message || "Could not send your repair request.";
      setFormError(message);
      if (error instanceof ApiRequestError) {
        setErrors(mapBookingFieldErrors(error.details));
      }
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const descriptionLength = form.problemDescription.trim().length;

  return (
    <div className="space-y-8">
      <Link
        href={`/services/${encodeURIComponent(service.id)}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to service details
      </Link>

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-[8/5] bg-muted">
              <Image
                src={serviceImage(service)}
                alt={service.title}
                fill
                unoptimized
                priority
                sizes="(min-width: 1024px) 35vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {service.category}
              </p>
              <h1 className="mt-1.5 font-heading text-2xl font-bold text-balance">
                {service.title}
              </h1>
              <p className="mt-2 text-sm font-semibold text-primary">
                {formatPrice(service.basePrice)}
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Technician</dt>
                  <dd className="text-right font-medium">{service.technicianName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Service mode</dt>
                  <dd className="text-right font-medium">{service.serviceMode}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Area</dt>
                  <dd className="text-right font-medium">{service.serviceArea}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <p>
              Your name and email come from your verified account. Payment is collected only after
              the repair is complete.
            </p>
          </div>
        </aside>

        <Card>
          <CardHeader>
            <CardTitle>Request this repair</CardTitle>
            <CardDescription>
              Tell the technician what is wrong and when you would like them to visit.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-5">
              {formError ? (
                <div
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                >
                  {formError}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="customer-name" className="text-sm font-medium">
                    Customer name
                  </label>
                  <Input
                    id="customer-name"
                    value={sessionUser.name || ""}
                    readOnly
                    className="h-10 bg-muted/40"
                  />
                  <p className="text-xs text-muted-foreground">Verified by your account.</p>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="customer-email" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="customer-email"
                    type="email"
                    value={sessionUser.email || ""}
                    readOnly
                    className="h-10 bg-muted/40"
                  />
                  <p className="text-xs text-muted-foreground">Verified by your account.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-sm font-medium">
                    Phone
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={30}
                    placeholder="+880 1700 000000"
                    value={form.phone}
                    onChange={update("phone")}
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    className="h-10"
                  />
                  <FieldError id="phone-error" message={errors.phone} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="preferred-date" className="text-sm font-medium">
                    Preferred date
                  </label>
                  <Input
                    id="preferred-date"
                    name="preferredDate"
                    type="date"
                    min={today}
                    value={form.preferredDate}
                    onChange={update("preferredDate")}
                    aria-invalid={errors.preferredDate ? true : undefined}
                    aria-describedby={errors.preferredDate ? "preferred-date-error" : undefined}
                    className="h-10"
                  />
                  <FieldError id="preferred-date-error" message={errors.preferredDate} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="address" className="text-sm font-medium">
                  Service address
                </label>
                <Input
                  id="address"
                  name="address"
                  autoComplete="street-address"
                  maxLength={200}
                  placeholder="House, street and area"
                  value={form.address}
                  onChange={update("address")}
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={errors.address ? "address-error" : undefined}
                  className="h-10"
                />
                <FieldError id="address-error" message={errors.address} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="problem-description" className="text-sm font-medium">
                  What is the problem?
                </label>
                <Textarea
                  id="problem-description"
                  name="problemDescription"
                  rows={6}
                  maxLength={1000}
                  placeholder="Describe the issue, when it started and any symptoms you have noticed."
                  value={form.problemDescription}
                  onChange={update("problemDescription")}
                  aria-invalid={errors.problemDescription ? true : undefined}
                  aria-describedby={
                    errors.problemDescription
                      ? "problem-description-hint problem-description-error"
                      : "problem-description-hint"
                  }
                />
                <p
                  id="problem-description-hint"
                  className={descriptionLength < 20 ? "text-xs text-muted-foreground" : "text-xs text-primary"}
                >
                  {descriptionLength}/1000 characters · at least 20 required
                </p>
                <FieldError id="problem-description-error" message={errors.problemDescription} />
              </div>
            </CardContent>

            <CardFooter className="flex-col items-stretch gap-3">
              <Button type="submit" className="h-10 w-full" disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" /> : <CalendarDays />}
                {submitting ? "Sending request..." : "Send repair request"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                You can cancel the request until a technician accepts it.
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
