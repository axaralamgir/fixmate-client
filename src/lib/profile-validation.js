const PHONE_PATTERN = /^[0-9+()\-\s]{7,30}$/;

const trimmed = (value) => (typeof value === "string" ? value.trim() : "");

const isValidHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** Client-side mirror of the allowlisted /profile rules; the API is authoritative. */
export function validateProfileForm(values) {
  const errors = {};

  const name = trimmed(values.name);
  if (name.length < 2 || name.length > 80) {
    errors.name = "Use 2–80 characters.";
  }

  const phone = trimmed(values.phone);
  if (!PHONE_PATTERN.test(phone)) {
    errors.phone = "Use 7–30 characters (digits, +, spaces, parentheses or hyphens).";
  }

  const area = trimmed(values.area);
  if (area && (area.length < 2 || area.length > 120)) {
    errors.area = "Use 2–120 characters, or leave this empty.";
  }

  if (trimmed(values.bio).length > 500) {
    errors.bio = "Use at most 500 characters.";
  }

  const image = trimmed(values.image);
  if (image && !isValidHttpUrl(image)) {
    errors.image = "Enter a valid HTTP(S) image URL.";
  }

  return errors;
}

export function normalizeProfileValues(values) {
  return {
    name: trimmed(values.name),
    phone: trimmed(values.phone),
    area: trimmed(values.area),
    bio: trimmed(values.bio),
    image: trimmed(values.image),
  };
}
