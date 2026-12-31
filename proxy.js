import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "ws_session";

// Routes that require an authenticated session.
const PROTECTED_PREFIXES = [
  "/tool",
  "/dashboard",
  "/history",
  "/scan",
  "/report",
  "/scams",
  "/admin",
];

// Auth pages that redirect signed-in users back to the app.
const AUTH_PAGES = ["/login", "/register"];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAuthPage(pathname) {
  return AUTH_PAGES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function getSafeNextPath(value) {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/dashboard";
}

async function hasValidSession(token) {
  const secret = process.env.JWT_SECRET?.trim();
  if (!token || !secret) {
    return false;
  }

  try {
    const secretBytes = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretBytes, {
      algorithms: ["HS256"],
    });
    return typeof payload.sub === "string" && typeof payload.email === "string";
  } catch {
    return false;
  }
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = await hasValidSession(token);

  if (isProtectedPath(pathname) && !authenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);

    const response = NextResponse.redirect(loginUrl);
    if (token) {
      // Clear stale/invalid session cookie so the browser stops sending it.
      response.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
    }
    return response;
  }

  if (isAuthPage(pathname) && authenticated) {
    const target = getSafeNextPath(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/tool/:path*",
    "/dashboard/:path*",
    "/history/:path*",
    "/scan/:path*",
    "/report/:path*",
    "/scams/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
