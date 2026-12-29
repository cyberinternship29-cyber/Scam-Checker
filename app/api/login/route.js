import { NextResponse } from "next/server";
import { loginUser } from "@/lib/loginUser";
import { findByEmail, isDatabaseConfigured } from "@/lib/db";
import {
  verifyPassword,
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

  if (!isAuthSecretConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Authentication is not configured. Please set JWT_SECRET on the server.",
      },
      { status: 503 }
    );
  }

  try {
    let sessionToken = null;

    const result = await loginUser(body, {
      findByEmail,
      verifyPassword,
      createSession: async (safeUser) => {
        sessionToken = await signSessionToken(safeUser);
      },
    });

    if (!result.ok) {
      return NextResponse.json(result, {
        status: result.fieldErrors ? 400 : 401,
      });
    }

    const response = NextResponse.json(result, { status: 200 });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      getSessionCookieOptions()
    );

    return response;
  } catch (error) {
    if (error?.code === "DB_NOT_CONFIGURED" || error?.code === "AUTH_NOT_CONFIGURED") {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 503 }
      );
    }

    console.error("POST /api/login failed:", error?.message || error);
    return NextResponse.json(
      { ok: false, error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
