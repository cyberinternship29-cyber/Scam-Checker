"use client";

import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

/**
 * Displays prominent Log In and Register actions on the landing screen
 * for unauthenticated visitors. Disappears immediately once signed in.
 */
export default function HeroAuthButtons() {
  const { user, loading, openAuthModal } = useAuth();

  if (loading || user) {
    return null;
  }

  return (
    <div className="mx-auto mt-8 flex max-w-lg flex-col items-center gap-3 rounded-2xl border border-emerald-500/25 bg-slate-900/80 px-5 py-4 sm:flex-row sm:justify-between">
      <p className="text-center text-sm text-slate-300 sm:text-left">
        Please <span className="font-semibold text-white">log in</span> or{" "}
        <span className="font-semibold text-white">register</span> to unlock scanning and tools.
      </p>
      <div className="flex shrink-0 items-center gap-2.5">
        <Link
          href="/login"
          onClick={(event) => {
            event.preventDefault();
            openAuthModal("login", {
              message: "Log in to unlock WebShield scanning and analytics.",
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:border-emerald-500/60 hover:text-emerald-300"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          Log In
        </Link>
        <Link
          href="/register"
          onClick={(event) => {
            event.preventDefault();
            openAuthModal("register", {
              message: "Create a free account to unlock WebShield scanning and analytics.",
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Register
        </Link>
      </div>
    </div>
  );
}
