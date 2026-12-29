import { validateLogin } from "./validateLogin.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

function toSafeUser(user) {
  return {
    id: String(user.id),
    email: String(user.email).toLowerCase(),
    displayName: user.displayName ?? null,
  };
}

/**
 * Pure, decoupled user login handler.
 * Accepts injected callbacks for user lookup, password verification, and session creation.
 *
 * @param {unknown} input Raw login payload `{ email, password }`.
 * @param {{
 *   findByEmail?: (email: string) => unknown | Promise<unknown>,
 *   verifyPassword?: (password: string, passwordHash: string) => boolean | Promise<boolean>,
 *   createSession?: (user: { id: string, email: string, displayName: string | null }) => unknown | Promise<unknown>,
 * }} [deps]
 * @returns {Promise<{ ok: true, user: { id: string, email: string, displayName: string | null } } | { ok: false, error: string, fieldErrors?: Record<string, string> }>}
 */
export async function loginUser(input, deps = {}) {
  const validation = validateLogin(input);

  if (!validation.ok) {
    return validation;
  }

  const { email, password } = validation.value;
  const { findByEmail, verifyPassword, createSession } = deps;

  if (typeof findByEmail !== "function") {
    return {
      ok: false,
      error: "A user lookup callback must be provided.",
    };
  }

  if (typeof verifyPassword !== "function") {
    return {
      ok: false,
      error: "A password verifier callback must be provided.",
    };
  }

  const storedUser = await findByEmail(email);

  if (!storedUser || typeof storedUser.passwordHash !== "string" || storedUser.passwordHash.length === 0) {
    return {
      ok: false,
      error: INVALID_CREDENTIALS_MESSAGE,
    };
  }

  const isPasswordValid = await verifyPassword(password, storedUser.passwordHash);

  if (!isPasswordValid) {
    return {
      ok: false,
      error: INVALID_CREDENTIALS_MESSAGE,
    };
  }

  const safeUser = toSafeUser(storedUser);

  if (typeof createSession === "function") {
    await createSession(safeUser);
  }

  return {
    ok: true,
    user: safeUser,
  };
}
