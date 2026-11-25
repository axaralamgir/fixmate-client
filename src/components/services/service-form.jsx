"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import { serviceImage } from "@/lib/format";
import { ApiRequestError, createService, updateService, uploadServiceImage } from "@/lib/service-api";
import {
  isSupportedServiceImage,
  mapApiFieldErrors,
  MAX_SERVICE_IMAGE_BYTES,
  validateServiceForm,
  validateTechnicianIdentity,
} from "@/lib/service-validation";

const EMPTY_FORM = {
  title: "",
  category: SERVICE_CATEGORIES[0],
  description: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: SERVICE_MODES[0],
  serviceArea: "",
  image: "",
};

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

function FieldError({ message }) {
  return message ? <p className="mt-1 text-xs font-medium text-destructive">{message}</p> : null;
}

function formFromService(service) {
  if (!service) return EMPTY_FORM;

  return {
    title: service.title || "",
    category: service.category || SERVICE_CATEGORIES[0],
    description: service.description || "",
    basePrice: service.basePrice != null ? String(service.basePrice) : "",
    estimatedDuration: service.estimatedDuration || "",
    serviceMode: service.serviceMode || SERVICE_MODES[0],
    serviceArea: service.serviceArea || "",
    image: service.image || "",
  };
}

export default function ServiceForm({ sessionUser, initialService = null }) {
  const router = useRouter();
  const serviceId = initialService?.id;
  const isEditing = Boolean(serviceId);

  const [form, setForm] = useState(() => formFromService(initialService));
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(() => serviceImage(formFromService(initialService)));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const previewObjectUrlRef = useRef("");

  // Only release the browser URL on unmount; creating it stays in the file handler.
  useEffect(
    () => () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    },
    [],
  );

  const releasePreviewUrl = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = "";
    }
  };

  const update = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleFile = (event) => {
    const selected = event.target.files?.[0] || null;
    releasePreviewUrl();

    if (!selected) {
      setFile(null);
      setPreviewUrl(serviceImage(form));
      return;
    }

    if (!isSupportedServiceImage(selected)) {
      setFile(null);
      setPreviewUrl(serviceImage(form));
      setErrors((current) => ({ ...current, image: "Choose a JPG, PNG, WEBP or GIF image." }));
      return;
    }

    if (selected.size > MAX_SERVICE_IMAGE_BYTES) {
      setFile(null);
      setPreviewUrl(serviceImage(form));
      setErrors((current) => ({ ...current, image: "The image must be 5 MB or smaller." }));
      return;
    }

    const objectUrl = URL.createObjectURL(selected);
    previewObjectUrlRef.current = objectUrl;
    setFile(selected);
    setPreviewUrl(objectUrl);
    setErrors((current) => ({ ...current, image: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const identityErrors = validateTechnicianIdentity(sessionUser);
    const nextErrors = validateServiceForm(
      { ...form, image: file ? "https://upload.pending/image" : form.image },
      { requireImage: !file && !form.image, skipImage: Boolean(file) },
    );
    const allErrors = { ...identityErrors, ...nextErrors };
    setErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = form.image;

      if (file) {
        setUploading(true);
        const uploaded = await uploadServiceImage(file);
        imageUrl = uploaded.url;
        setUploading(false);
      }

      const values = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        image: imageUrl,
        basePrice: Number(form.basePrice),
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode,
        serviceArea: form.serviceArea.trim(),
      };

      if (isEditing) {
        await updateService(serviceId, values);
        toast.success("Service updated and returned to pending review.");
      } else {
        await createService(values);
        toast.success("Service submitted for admin approval.");
      }

      router.push("/dashboard/technician/services");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setErrors((current) => ({ ...current, ...mapApiFieldErrors(error.details) }));
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      toast.error(error.message || "Could not save this service.");
    } finally {
      setUploading(false);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/technician/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        My services
      </Link>

      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          {isEditing ? "Edit listing" : "New listing"}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">
          {isEditing ? "Update your service" : "Add a service"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Every submission is reviewed by an administrator before customers can see it.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError ? (
          <div
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          >
            {formError}
          </div>
        ) : null}

        {isEditing ? (
          <div className="flex gap-3 rounded-lg border border-highlight/40 bg-highlight/10 p-3 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-highlight-strong" aria-hidden="true" />
            <p>Saving changes will return this service to pending approval.</p>
          </div>
        ) : null}

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold">Service details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="text-sm font-medium">
                Title
              </label>
              <Input
                id="title"
                value={form.title}
                onChange={update("title")}
                placeholder="e.g. iPhone screen replacement"
                aria-invalid={errors.title ? true : undefined}
                className={FIELD_CLASS}
              />
              <FieldError message={errors.title} />
            </div>

            <div>
              <label htmlFor="category" className="text-sm font-medium">
                Category
              </label>
              <select
                id="category"
                value={form.category}
                onChange={update("category")}
                aria-invalid={errors.category ? true : undefined}
                className={FIELD_CLASS}
              >
                {SERVICE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={errors.category} />
            </div>

            <div>
              <label htmlFor="serviceMode" className="text-sm font-medium">
                Service mode
              </label>
              <select
                id="serviceMode"
                value={form.serviceMode}
                onChange={update("serviceMode")}
                aria-invalid={errors.serviceMode ? true : undefined}
                className={FIELD_CLASS}
              >
                {SERVICE_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
              <FieldError message={errors.serviceMode} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>
              <Textarea
                id="description"
                value={form.description}
                onChange={update("description")}
                placeholder="Describe what is included, your experience and any customer requirements."
                rows={5}
                aria-invalid={errors.description ? true : undefined}
              />
              <FieldError message={errors.description} />
            </div>

            <div>
              <label htmlFor="basePrice" className="text-sm font-medium">
                Starting price (BDT)
              </label>
              <Input
                id="basePrice"
                type="number"
                min="1"
                step="1"
                value={form.basePrice}
                onChange={update("basePrice")}
                placeholder="1500"
                aria-invalid={errors.basePrice ? true : undefined}
                className={FIELD_CLASS}
              />
              <FieldError message={errors.basePrice} />
            </div>

            <div>
              <label htmlFor="estimatedDuration" className="text-sm font-medium">
                Estimated duration
              </label>
              <Input
                id="estimatedDuration"
                value={form.estimatedDuration}
                onChange={update("estimatedDuration")}
                placeholder="e.g. 45 minutes"
                aria-invalid={errors.estimatedDuration ? true : undefined}
                className={FIELD_CLASS}
              />
              <FieldError message={errors.estimatedDuration} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="serviceArea" className="text-sm font-medium">
                Service area
              </label>
              <Input
                id="serviceArea"
                value={form.serviceArea}
                onChange={update("serviceArea")}
                placeholder="e.g. Dhaka North"
                aria-invalid={errors.serviceArea ? true : undefined}
                className={FIELD_CLASS}
              />
              <FieldError message={errors.serviceArea} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold">Service image</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-[180px_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
              {previewUrl.startsWith("blob:") ? (
                // A local object URL is only used for the temporary preview.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Selected service image preview"
                  className="size-full object-cover"
                />
              ) : (
                <Image
                  src={previewUrl || serviceImage(form)}
                  alt="Service image preview"
                  fill
                  unoptimized
                  sizes="180px"
                  className="object-cover"
                />
              )}
            </div>
            <div>
              <label htmlFor="serviceImage" className="text-sm font-medium">
                Upload an image
              </label>
              <Input
                id="serviceImage"
                type="file"
                accept={["image/jpeg", "image/png", "image/webp", "image/gif"].join(",")}
                onChange={handleFile}
                aria-invalid={errors.image ? true : undefined}
                className="h-auto border-dashed py-2"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, WEBP or GIF up to 5 MB. Stored on ImgBB through FixMate.
              </p>
              {file ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary">
                  <UploadCloud className="size-3.5" aria-hidden="true" />
                  {file.name}
                </p>
              ) : null}
              <FieldError message={errors.image} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold">Technician identity</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Taken from your authenticated session. It cannot be changed here.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="technicianName" className="text-sm font-medium">
                Full name
              </label>
              <Input id="technicianName" value={sessionUser?.name || ""} readOnly className={FIELD_CLASS} />
              <FieldError message={errors.name} />
            </div>
            <div>
              <label htmlFor="technicianEmail" className="text-sm font-medium">
                Email
              </label>
              <Input id="technicianEmail" value={sessionUser?.email || ""} readOnly className={FIELD_CLASS} />
              <FieldError message={errors.email} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-10" disabled={submitting || uploading}>
            {submitting || uploading ? <Loader2 className="animate-spin" /> : null}
            {uploading
              ? "Uploading image..."
              : submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Submit for approval"}
          </Button>
          <ButtonLinkFallback />
        </div>
      </form>
    </div>
  );
}

function ButtonLinkFallback() {
  return (
    <Link
      href="/dashboard/technician/services"
      className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
    >
      Cancel
    </Link>
  );
}
