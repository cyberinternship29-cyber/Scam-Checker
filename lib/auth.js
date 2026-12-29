import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "ws_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const BCRYPT_SALT_ROUNDS = 12;

export function isAuthSecretConfigured() {
  return typeof process.env.JWT_SECRET === "string" && process.env.JWT_SECRET.trim().length > 0;
}

function getJwtSecretBytes() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    const error = new Error("Session secret is not configured. Set the JWT_SECRET environment variable.");
    error.code = "AUTH_NOT_CONFIGURED";
    throw error;
  }
  return new TextEncoder().encode(secret);
}

/**
 * Hash a plaintext password with bcryptjs before storing.
 *
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

/**
 * Verify a plaintext password against a stored bcrypt hash.
 *
 * @param {string} password
 * @param {string} passwordHash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, passwordHash) {
  if (typeof password !== "string" || typeof passwordHash !== "string" || !passwordHash) {
    return false;
  }
  return bcrypt.compare(password, passwordHash);
}

/**
 * Sign a short-lived HTTP-only session JWT containing safe user fields only.
 *
 * @param {{ id: string, email: string, displayName: string | null }} user
 * @returns {Promise<string>}
 */
export async function signSessionToken(user) {
  const secret = getJwtSecretBytes();

  return new SignJWT({
    email: user.email,
    displayName: user.displayName ?? null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secret);
}

/**
 * Verify a session JWT and return safe user info, or null if invalid/expired.
 *
 * @param {string | undefined} token
 * @returns {Promise<{ id: string, email: string, displayName: string | null } | null>}
 */
export async function verifySessionToken(token) {
  if (!token || !isAuthSecretConfigured()) {
    return null;
  }

  try {
    const secret = getJwtSecretBytes();
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email.toLowerCase(),
      displayName: typeof payload.displayName === "string" ? payload.displayName : null,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function getClearedCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

/**
 * Read and verify the current signed-in user from a Next.js cookies() store.
 *
 * @param {{ get: (name: string) => { value?: string } | undefined }} cookieStore
 * @returns {Promise<{ id: string, email: string, displayName: string | null } | null>}
 */
export async function getSessionUser(cookieStore) {
  const token = cookieStore?.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
