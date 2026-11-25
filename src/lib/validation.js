export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 6;
export const SELF_SIGNUP_ROLES = ["customer", "technician"];

export const passwordChecks = (password = "") => ({
  length: password.length >= PASSWORD_MIN_LENGTH,
  lowercase: /[a-z]/.test(password),
  uppercase: /[A-Z]/.test(password),
});

export const isStrongPassword = (password = "") =>
  Object.values(passwordChecks(password)).every(Boolean);

/**
 * Client-side mirror of the server-side signup rules in lib/auth.js.
 * The server stays authoritative; this only improves form feedback.
 */
export const validateSignUp = ({ name, email, password, role }) => {
  const errors = {};

  if (!name?.trim() || name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }

  if (!email?.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (!isStrongPassword(password)) {
    errors.password =
      "Use at least 6 characters, including an uppercase and a lowercase letter.";
  }

  if (!SELF_SIGNUP_ROLES.includes(role)) {
    errors.role = "Choose Customer or Technician.";
  }

  return errors;
};

export const validateSignIn = ({ email, password }) => {
  const errors = {};

  if (!email?.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
};
