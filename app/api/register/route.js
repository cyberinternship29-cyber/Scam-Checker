import { NextResponse } from "next/server";
import { registerUser } from "@/lib/registerUser";
import { findByEmail, saveUser, isDatabaseConfigured } from "@/lib/db";
import {
  hashPassword,
  signSessionToken,
  isAuthSecretConfigured,
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
} from "@/lib/auth";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Database is not configured. Please set DATABASE_URL on the server.",
      },
      { status: 503 }
    );
  }

  try {
    const result = await registerUser(body, {
      findByEmail,
      hashPassword,
      saveUser,
    });

    if (!result.ok) {
      const isDuplicate =
        result.fieldErrors?.email &&
        /already exists|already registered/i.test(result.fieldErrors.email);

      return NextResponse.json(result, {
        status: isDuplicate ? 409 : 400,
      });
    }

    // Automatically sign in the newly registered user when JWT_SECRET is set
    // so gated UI and protected routes unlock immediately without a refresh.
    if (isAuthSecretConfigured()) {
      const sessionToken = await signSessionToken(result.user);
      const response = NextResponse.json(
        { ...result, authenticated: true },
        { status: 201 }
      );
      response.cookies.set(
        SESSION_COOKIE_NAME,
        sessionToken,
        getSessionCookieOptions()
      );
      return response;
    }

    return NextResponse.json({ ...result, authenticated: false }, { status: 201 });
  } catch (error) {
    if (error?.code === "23505") {
      const message = "An account with this email already exists.";
      return NextResponse.json(
        { ok: false, error: message, fieldErrors: { email: message } },
        { status: 409 }
      );
    }

    if (error?.code === "DB_NOT_CONFIGURED") {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 503 }
      );
    }

    console.error("POST /api/register failed:", error?.message || error);
    return NextResponse.json(
      { ok: false, error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
