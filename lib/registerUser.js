import { validateRegistration } from "./validateRegistration.js";

function defaultGenerateId() {
  return globalThis.crypto.randomUUID();
}

function toSafeUser(user, fallback) {
  return {
    id: String(user?.id ?? fallback.id),
    email: String(user?.email ?? fallback.email).toLowerCase(),
    displayName:
      user && "displayName" in user
        ? user.displayName ?? null
        : fallback.displayName,
  };
}

/**
 * Pure, decoupled user registration handler.
 * Accepts optional injected callbacks for duplicate checks, password hashing,
 * ID generation, and persistence so it has no database or HTTP dependency.
 *
 * @param {unknown} input Raw registration payload `{ email, password, displayName? }`.
 * @param {{
 *   findByEmail?: (email: string) => unknown | Promise<unknown>,
 *   findUserByEmail?: (email: string) => unknown | Promise<unknown>,
 *   hashPassword?: (password: string) => string | Promise<string>,
 *   saveUser?: (record: { id: string, email: string, displayName: string | null, passwordHash?: string }) => unknown | Promise<unknown>,
 *   generateId?: () => string,
 * }} [deps]
 * @returns {Promise<{ ok: true, user: { id: string, email: string, displayName: string | null } } | { ok: false, error: string, fieldErrors?: Record<string, string> }>}
 */
export async function registerUser(input, deps = {}) {
  const validation = validateRegistration(input);

  if (!validation.ok) {
    return validation;
  }

  const { email, password, displayName } = validation.value;
  const {
    findByEmail,
    findUserByEmail,
    hashPassword,
    saveUser,
    generateId = defaultGenerateId,
  } = deps;

  const lookupByEmail =
    typeof findByEmail === "function" ? findByEmail : findUserByEmail;

  if (typeof lookupByEmail === "function") {
    const existing = await lookupByEmail(email);
    if (existing) {
      const message = "An account with this email already exists.";
      return {
        ok: false,
        error: message,
        fieldErrors: { email: message },
      };
    }
  }

  let passwordHash;
  if (typeof hashPassword === "function") {
    const hashed = await hashPassword(password);
    if (typeof hashed !== "string" || hashed.length === 0) {
      return {
        ok: false,
        error: "Password hashing failed.",
      };
    }
    passwordHash = hashed;
  } else if (typeof saveUser === "function") {
    return {
      ok: false,
      error: "A password hasher must be provided when saving a user.",
    };
  }

  const id = String(generateId());
  const baseUser = { id, email, displayName };

  if (typeof saveUser === "function") {
    const saved = await saveUser({ ...baseUser, passwordHash });
    return {
      ok: true,
      user: toSafeUser(saved, baseUser),
    };
  }

  return {
    ok: true,
    user: baseUser,
  };
}
