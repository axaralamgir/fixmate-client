const SERVICE_IMAGES = {
  Smartphone: "/images/services/smartphone.svg",
  "Laptop & PC": "/images/services/laptop.svg",
  AC: "/images/services/ac.svg",
  Refrigerator: "/images/services/refrigerator.svg",
  TV: "/images/services/tv.svg",
  "Washing Machine": "/images/services/washing-machine.svg",
  Electrical: "/images/services/electrical.svg",
};

/** Prices are always shown as BDT with no decimals. */
/** Short, locale-stable date used by management tables and cards. */
export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Price on request";

  return `৳${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)}`;
}

/** A completed job's agreed final amount supersedes the original estimate. */
export function bookingAmount(booking) {
  const finalAmount = booking?.finalAmount;
  if (finalAmount !== null && finalAmount !== undefined && finalAmount !== "") {
    const value = Number(finalAmount);
    if (Number.isFinite(value)) return value;
  }

  return Number(booking?.amount);
}

/**
 * Service images may be a local demo asset or an ImgBB URL returned by the
 * upload API. Anything else falls back to a safe category illustration.
 */
export function serviceImage(service) {
  const image = typeof service?.image === "string" ? service.image.trim() : "";
  if (image.startsWith("/images/")) return image;
  if (/^https:\/\/(?:i\.imgbb\.com|i\.ibb\.co)\//i.test(image)) return image;

  return SERVICE_IMAGES[service?.category] ?? "/images/services/smartphone.svg";
}
