import { describe, expect, it, vi, afterEach } from "vitest";
import { loginUser, validateLogin, registerUser } from "../lib/index.js";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "../lib/auth.js";

const originalJwtSecret = process.env.JWT_SECRET;

afterEach(() => {
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

describe("validateLogin", () => {
  it("rejects non-object inputs", () => {
    expect(validateLogin(null)).toEqual({
      ok: false,
      error: "Login input must be an object.",
    });
    expect(validateLogin([])).toHaveProperty("ok", false);
  });

  it("normalizes email to lowercase and preserves password as-is", () => {
    const result = validateLogin({
      email: "  User@Example.COM ",
      password: " My Secret 123 ",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        email: "user@example.com",
        password: " My Secret 123 ",
      },
    });
  });

  it("returns fieldErrors for empty or invalid email and missing password", () => {
    const result = validateLogin({ email: "invalid-email", password: "" });

    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("email");
    expect(result.fieldErrors).toHaveProperty("password");
  });
});

describe("loginUser", () => {
  it("does not query findByEmail when validation fails", async () => {
    const findByEmail = vi.fn();
    const verifyPasswordCb = vi.fn();

    const result = await loginUser(
      { email: "", password: "" },
      { findByEmail, verifyPassword: verifyPasswordCb }
    );

    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("email");
    expect(result.fieldErrors).toHaveProperty("password");
    expect(findByEmail).not.toHaveBeenCalled();
    expect(verifyPasswordCb).not.toHaveBeenCalled();
  });

  it("returns generic error when user is not found", async () => {
    const verifyPasswordCb = vi.fn();
    const createSession = vi.fn();

    const result = await loginUser(
      { email: "missing@example.com", password: "Password1" },
      {
        findByEmail: async () => null,
        verifyPassword: verifyPasswordCb,
        createSession,
      }
    );

    expect(result).toEqual({
      ok: false,
      error: "Invalid email or password.",
    });
    expect(verifyPasswordCb).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("returns generic error when password verification fails", async () => {
    const createSession = vi.fn();

    const result = await loginUser(
      { email: "alice@example.com", password: "WrongPassword1" },
      {
        findByEmail: async () => ({
          id: "u1",
          email: "alice@example.com",
          displayName: "Alice",
          passwordHash: "stored-hash",
        }),
        verifyPassword: async () => false,
        createSession,
      }
    );

    expect(result).toEqual({
      ok: false,
      error: "Invalid email or password.",
    });
    expect(createSession).not.toHaveBeenCalled();
  });

  it("calls createSession and returns only safe user fields on success", async () => {
    const findByEmail = vi.fn(async () => ({
      id: "u1",
      email: "ALICE@example.com",
      displayName: "Alice",
      passwordHash: "secret-hash",
      createdAt: "2026-01-01T00:00:00.000Z",
    }));
    const verifyPasswordCb = vi.fn(async () => true);
    const createSession = vi.fn(async () => {});

    const result = await loginUser(
      { email: "  Alice@Example.com  ", password: "Password1" },
      {
        findByEmail,
        verifyPassword: verifyPasswordCb,
        createSession,
      }
    );

    expect(findByEmail).toHaveBeenCalledWith("alice@example.com");
    expect(verifyPasswordCb).toHaveBeenCalledWith("Password1", "secret-hash");
    expect(createSession).toHaveBeenCalledWith({
      id: "u1",
      email: "alice@example.com",
      displayName: "Alice",
    });
    expect(result).toEqual({
      ok: true,
      user: {
        id: "u1",
        email: "alice@example.com",
        displayName: "Alice",
      },
    });
    expect(result.user).not.toHaveProperty("passwordHash");
    expect(result.user).not.toHaveProperty("password");
  });
});

describe("registerUser findByEmail callback alias", () => {
  it("supports injected findByEmail callback for duplicate detection", async () => {
    const findByEmail = vi.fn(async () => ({ id: "existing" }));

    const result = await registerUser(
      { email: "dup@example.com", password: "Password1" },
      { findByEmail }
    );

    expect(findByEmail).toHaveBeenCalledWith("dup@example.com");
    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("email");
  });
});

describe("lib/auth helpers", () => {
  it("hashes and verifies passwords with bcryptjs", async () => {
    const hash = await hashPassword("StrongPass99");
    expect(hash).not.toBe("StrongPass99");
    expect(await verifyPassword("StrongPass99", hash)).toBe(true);
    expect(await verifyPassword("WrongPass99", hash)).toBe(false);
  });

  it("signs and verifies session JWTs without exposing secrets", async () => {
    process.env.JWT_SECRET = "test-secret-for-unit-tests-only-change-in-prod";
    const user = { id: "user-1", email: "test@example.com", displayName: "Tester" };

    const token = await signSessionToken(user);
    const verified = await verifySessionToken(token);

    expect(verified).toEqual(user);
    expect(await verifySessionToken("invalid.jwt.token")).toBeNull();
  });
});
