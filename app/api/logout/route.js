import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getClearedCookieOptions } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, "", getClearedCookieOptions());
  return response;
}
