import { describe, expect, it, vi } from "vitest";
import {
  MAX_DISPLAY_NAME_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  registerUser,
  validateRegistration,
} from "../lib/index.js";

describe("validateRegistration", () => {
  it("rejects non-object inputs", () => {
    expect(validateRegistration(null)).toEqual({
      ok: false,
      error: "Registration input must be an object.",
    });
    expect(validateRegistration("email@example.com")).toHaveProperty("ok", false);
    expect(validateRegistration([])).toHaveProperty("ok", false);
  });

  it("normalizes email to lowercase and trims displayName", () => {
    const result = validateRegistration({
      email: "  Alice.Smith@Example.COM  ",
      password: "Password1",
      displayName: "   Alice Smith   ",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        email: "alice.smith@example.com",
        password: "Password1",
        displayName: "Alice Smith",
      },
    });
  });

  it("treats omitted or blank displayName as null", () => {
    expect(
      validateRegistration({ email: "a@example.com", password: "Password1" })
    ).toMatchObject({ ok: true, value: { displayName: null } });

    expect(
      validateRegistration({
        email: "a@example.com",
        password: "Password1",
        displayName: "   ",
      })
    ).toMatchObject({ ok: true, value: { displayName: null } });
  });

  it("returns fieldErrors for invalid email, weak password, and overly long displayName", () => {
    const result = validateRegistration({
      email: "not-an-email",
      password: "short",
      displayName: "a".repeat(MAX_DISPLAY_NAME_LENGTH + 1),
    });

    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("email");
    expect(result.fieldErrors).toHaveProperty("password");
    expect(result.fieldErrors).toHaveProperty("displayName");
  });

  it("enforces email max length of 254 and password bounds of 8-128 with letters and numbers", () => {
    const longEmail = `${"a".repeat(60)}@${"b".repeat(200)}.com`;
    expect(longEmail.length).toBeGreaterThan(MAX_EMAIL_LENGTH);
    expect(
      validateRegistration({ email: longEmail, password: "Password1" }).fieldErrors
    ).toHaveProperty("email");

    expect(
      validateRegistration({ email: "user@example.com", password: "a1".repeat(4).slice(0, MIN_PASSWORD_LENGTH - 1) }).fieldErrors
    ).toHaveProperty("password");

    expect(
      validateRegistration({ email: "user@example.com", password: `a1${"b".repeat(MAX_PASSWORD_LENGTH)}` }).fieldErrors
    ).toHaveProperty("password");

    expect(
      validateRegistration({ email: "user@example.com", password: "onlyletters" }).fieldErrors
    ).toHaveProperty("password");

    expect(
      validateRegistration({ email: "user@example.com", password: "123456789" }).fieldErrors
    ).toHaveProperty("password");
  });

  it("rejects malformed emails with double dots or leading/trailing dots", () => {
    for (const bad of [".a@example.com", "a.@example.com", "a..b@example.com", "a@example..com", "a@-bad.com"]) {
      const res = validateRegistration({ email: bad, password: "Password1" });
      expect(res.ok).toBe(false);
      expect(res.fieldErrors).toHaveProperty("email");
    }
  });
});

describe("registerUser", () => {
  it("registers a user with no injected store and never returns raw password", async () => {
    const result = await registerUser(
      {
        email: "  USER@Example.com ",
        password: "SecretPassword9",
        displayName: "  Anas  ",
      },
      { generateId: () => "user-123" }
    );

    expect(result).toEqual({
      ok: true,
      user: {
        id: "user-123",
        email: "user@example.com",
        displayName: "Anas",
      },
    });
    expect(result.user).not.toHaveProperty("password");
    expect(result.user).not.toHaveProperty("passwordHash");
  });

  it("uses injected findUserByEmail, hashPassword, and saveUser without leaking secrets", async () => {
    const findUserByEmail = vi.fn(async () => null);
    const hashPassword = vi.fn(async (pw) => `hashed:${pw}`);
    const saveUser = vi.fn(async (record) => ({
      ...record,
      role: "user",
    }));

    const result = await registerUser(
      {
        email: "NewUser@Example.COM",
        password: "StrongPassword123",
        displayName: "New User",
      },
      {
        findUserByEmail,
        hashPassword,
        saveUser,
        generateId: () => "uuid-42",
      }
    );

    expect(findUserByEmail).toHaveBeenCalledWith("newuser@example.com");
    expect(hashPassword).toHaveBeenCalledWith("StrongPassword123");
    expect(saveUser).toHaveBeenCalledWith({
      id: "uuid-42",
      email: "newuser@example.com",
      displayName: "New User",
      passwordHash: "hashed:StrongPassword123",
    });

    expect(result).toEqual({
      ok: true,
      user: {
        id: "uuid-42",
        email: "newuser@example.com",
        displayName: "New User",
      },
    });
    expect(result.user).not.toHaveProperty("password");
    expect(result.user).not.toHaveProperty("passwordHash");
  });

  it("rejects duplicate email reported by injected findUserByEmail", async () => {
    const hashPassword = vi.fn();
    const saveUser = vi.fn();

    const result = await registerUser(
      {
        email: "Existing@Example.com",
        password: "StrongPassword123",
      },
      {
        findUserByEmail: async () => ({ id: "existing-1" }),
        hashPassword,
        saveUser,
      }
    );

    expect(result).toEqual({
      ok: false,
      error: "An account with this email already exists.",
      fieldErrors: {
        email: "An account with this email already exists.",
      },
    });
    expect(hashPassword).not.toHaveBeenCalled();
    expect(saveUser).not.toHaveBeenCalled();
  });

  it("refuses to call saveUser when no password hasher is provided", async () => {
    const saveUser = vi.fn();

    const result = await registerUser(
      {
        email: "safe@example.com",
        password: "StrongPassword123",
      },
      { saveUser }
    );

    expect(result).toEqual({
      ok: false,
      error: "A password hasher must be provided when saving a user.",
    });
    expect(saveUser).not.toHaveBeenCalled();
  });

  it("returns structured validation errors without calling injected callbacks", async () => {
    const findUserByEmail = vi.fn();
    const hashPassword = vi.fn();
    const saveUser = vi.fn();

    const result = await registerUser(
      {
        email: "bad-email",
        password: "123",
      },
      { findUserByEmail, hashPassword, saveUser }
    );

    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("email");
    expect(result.fieldErrors).toHaveProperty("password");
    expect(findUserByEmail).not.toHaveBeenCalled();
    expect(hashPassword).not.toHaveBeenCalled();
    expect(saveUser).not.toHaveBeenCalled();
  });
});
