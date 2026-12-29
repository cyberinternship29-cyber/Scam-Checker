export const MAX_EMAIL_LENGTH = 254;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_DISPLAY_NAME_LENGTH = 80;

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
 * Validate and normalize user registration input without leaking secrets.
 *
 * @param {unknown} input
 * @returns {{ ok: true, value: { email: string, password: string, displayName: string | null } } | { ok: false, error: string, fieldErrors?: Record<string, string> }}
 */
export function validateRegistration(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return {
      ok: false,
      error: "Registration input must be an object.",
    };
  }

  const fieldErrors = {};
  let email = "";
  let displayName = null;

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

  if (typeof input.password !== "string") {
    fieldErrors.password = "Password must be a string.";
  } else if (input.password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (input.password.length > MAX_PASSWORD_LENGTH) {
    fieldErrors.password = `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  } else if (!/[a-zA-Z]/.test(input.password) || !/\d/.test(input.password)) {
    fieldErrors.password = "Password must include at least one letter and one number.";
  }

  if (input.displayName !== undefined && input.displayName !== null) {
    if (typeof input.displayName !== "string") {
      fieldErrors.displayName = "Display name must be a string.";
    } else {
      const trimmedName = input.displayName.trim();
      if (trimmedName.length > MAX_DISPLAY_NAME_LENGTH) {
        fieldErrors.displayName = `Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`;
      } else {
        displayName = trimmedName.length === 0 ? null : trimmedName;
      }
    }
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
      displayName,
    },
  };
}
