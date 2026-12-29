import { MAX_EMAIL_LENGTH } from "./validateRegistration.js";

const EMAIL_BASIC_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmailFormat(email) {
  if (!EMAIL_BASIC_PATTERN.test(email)) {
    return false;
  }

  const atIndex = email.indexOf("@");
  const lastAtIndex = email.lastIndexOf("@");
  if (atIndex !== lastAtIndex) {
    return false;
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);

  if (localPart.length === 0 || localPart.length > 64) {
    return false;
  }
  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return false;
  }
  if (domainPart.startsWith(".") || domainPart.endsWith(".") || domainPart.includes("..")) {
    return false;
  }

  const labels = domainPart.split(".");
  return labels.every(
    (label) => label.length > 0 && !label.startsWith("-") && !label.endsWith("-")
  );
}

/**
 * Validate and normalize login credentials before querying a user store.
 *
 * @param {unknown} input
 * @returns {{ ok: true, value: { email: string, password: string } } | { ok: false, error: string, fieldErrors?: Record<string, string> }}
 */
export function validateLogin(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return {
      ok: false,
      error: "Login input must be an object.",
    };
  }

  const fieldErrors = {};
  let email = "";

  if (typeof input.email !== "string") {
    fieldErrors.email = "Email must be a string.";
  } else {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (normalizedEmail.length === 0) {
      fieldErrors.email = "Email is required.";
    } else if (normalizedEmail.length > MAX_EMAIL_LENGTH) {
      fieldErrors.email = `Email must be ${MAX_EMAIL_LENGTH} characters or fewer.`;
    } else if (!isValidEmailFormat(normalizedEmail)) {
      fieldErrors.email = "Please enter a valid email address.";
    } else {
      email = normalizedEmail;
    }
  }

  if (typeof input.password !== "string" || input.password.length === 0) {
    fieldErrors.password = "Password is required.";
  }

  const errorKeys = Object.keys(fieldErrors);
  if (errorKeys.length > 0) {
    return {
      ok: false,
      error: fieldErrors[errorKeys[0]],
      fieldErrors,
    };
  }

  return {
    ok: true,
    value: {
      email,
      password: input.password,
    },
  };
}
