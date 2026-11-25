import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/lib/constants";

export const MAX_SERVICE_IMAGE_BYTES = 5 * 1024 * 1024;
export const SERVICE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HTTP_URL_PATTERN = /^https?:\/\/\S+$/i;

export function validateTechnicianIdentity(user) {
  const errors = {};
  if (!user?.name?.trim()) errors.name = "A verified name is required.";
  if (!EMAIL_PATTERN.test(user?.email || "")) errors.email = "A verified email is required.";
  return errors;
}

export function isSupportedServiceImage(file) {
  return Boolean(file && SERVICE_IMAGE_TYPES.includes(file.type));
}

/**
 * Client-side mirror of the Express rules. The API remains authoritative;
 * this only avoids a round trip for obvious mistakes.
 */
export function validateServiceForm(
  values,
  { requireImage = false, skipImage = false } = {},
) {
  const errors = {};

  const title = values.title?.trim() || "";
  if (title.length < 3 || title.length > 100) {
    errors.title = "Use 3–100 characters.";
  }

  const description = values.description?.trim() || "";
  if (description.length < 20 || description.length > 1000) {
    errors.description = "Use 20–1000 characters.";
  }

  const estimatedDuration = values.estimatedDuration?.trim() || "";
  if (estimatedDuration.length < 2 || estimatedDuration.length > 80) {
    errors.estimatedDuration = "Describe the duration in 2–80 characters.";
  }

  const serviceArea = values.serviceArea?.trim() || "";
  if (serviceArea.length < 2 || serviceArea.length > 120) {
    errors.serviceArea = "Use 2–120 characters.";
  }

  if (!SERVICE_CATEGORIES.includes(values.category)) {
    errors.category = "Choose a service category.";
  }

  if (!SERVICE_MODES.includes(values.serviceMode)) {
    errors.serviceMode = "Choose a service mode.";
  }

  const price = Number(values.basePrice);
  if (!values.basePrice || !Number.isFinite(price) || price <= 0 || price > 1_000_000) {
    errors.basePrice = "Enter a price greater than zero.";
  }

  if (!skipImage) {
    const image = values.image?.trim() || "";
    if (requireImage && !image) {
      errors.image = "Upload a service image.";
    } else if (image && !HTTP_URL_PATTERN.test(image)) {
      errors.image = "Upload a service image before publishing.";
    }
  }

  return errors;
}

export function mapApiFieldErrors(details) {
  return details && typeof details === "object" && details.errors && typeof details.errors === "object"
    ? details.errors
    : {};
}
