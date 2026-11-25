const PHONE_PATTERN = /^[0-9+()\-\s]{7,30}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const trimmed = (value) => (typeof value === "string" ? value.trim() : "");

/** Local calendar date, matching the server's accepted YYYY-MM-DD format. */
export function todayISODate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Client-side mirror of the Express rules; the API remains authoritative. */
export function validateBookingForm(values) {
  const errors = {};

  const phone = trimmed(values.phone);
  if (!phone) {
    errors.phone = "Phone is required.";
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  const address = trimmed(values.address);
  if (address.length < 5 || address.length > 200) {
    errors.address = "Use 5–200 characters.";
  }

  const preferredDate = trimmed(values.preferredDate);
  if (!isRealDate(preferredDate)) {
    errors.preferredDate = "Choose a valid date.";
  } else if (preferredDate < todayISODate()) {
    errors.preferredDate = "Choose today or a future date.";
  }

  const description = trimmed(values.problemDescription);
  if (description.length < 20 || description.length > 1000) {
    errors.problemDescription = "Describe the problem in at least 20 characters.";
  }

  return errors;
}

export function mapBookingFieldErrors(details) {
  return details && typeof details === "object" && details.errors && typeof details.errors === "object"
    ? details.errors
    : {};
}
