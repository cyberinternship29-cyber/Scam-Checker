"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import ProtectedActionLink from "@/components/ProtectedActionLink";
import { useAuth } from "@/components/AuthProvider";

const NAV_LINKS = [
  { href: "/#features", label: "Features", protected: false },
  { href: "/#how-it-works", label: "How It Works", protected: false },
  { href: "/dashboard", label: "Analytics", protected: true },
  { href: "/history", label: "History", protected: true },
];

export default function Navbar() {
  const router = useRouter();
  const { user, loading, logout, openAuthModal } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const userLabel = user ? user.displayName || user.email : "";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setMenuOpen(false);
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-white transition hover:text-emerald-400"
          onClick={() => setMenuOpen(false)}
        >
          <BrandMark className="h-8 w-8" />
          <span>
            Web<span className="text-emerald-400">Shield</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((link) =>
            link.protected ? (
              <ProtectedActionLink
                key={link.href}
                href={link.href}
                showLock
                message="Please log in or register to access this tool."
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-emerald-400"
              >
                {link.label}
              </ProtectedActionLink>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-300 transition hover:text-emerald-400"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!loading && user ? (
            <>
              <span
                className="max-w-[160px] truncate rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200"
                title={user.email}
              >
                {userLabel}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-rose-500/50 hover:text-rose-300 disabled:opacity-60"
              >
                {loggingOut ? "Signing out..." : "Log Out"}
              </button>
            </>
          ) : !loading ? (
            <>
              <Link
                href="/login"
                onClick={(event) => {
                  event.preventDefault();
                  openAuthModal("login", {
                    message: "Log in to access WebShield scanning and analytics.",
                  });
                }}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Log In
              </Link>
              <Link
                href="/register"
                onClick={(event) => {
                  event.preventDefault();
                  openAuthModal("register", {
                    message: "Create an account to unlock WebShield scanning and analytics.",
                  });
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-slate-100 transition hover:border-emerald-500/60 hover:text-emerald-300"
              >
                Register
              </Link>
            </>
          ) : null}

          <ProtectedActionLink
            href="/tool"
            showLock
            message="Please log in or register to run a website scan."
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            Start Scan
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </ProtectedActionLink>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-400 md:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-slate-950 px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) =>
              link.protected ? (
                <ProtectedActionLink
                  key={link.href}
                  href={link.href}
                  showLock
                  onNavigate={() => setMenuOpen(false)}
                  message="Please log in or register to access this tool."
                  className="inline-flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-900 hover:text-emerald-400"
                >
                  {link.label}
                </ProtectedActionLink>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-900 hover:text-emerald-400"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            )}

            <div className="my-2 border-t border-slate-800" />

            {!loading && user ? (
              <>
                <div className="px-3 py-2 text-xs font-medium text-slate-400">
                  Signed in as{" "}
                  <span className="font-semibold text-slate-100">{userLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg border border-slate-700 px-3 py-2.5 text-left text-sm font-medium text-slate-200 transition hover:border-rose-500/50 hover:text-rose-300 disabled:opacity-60"
                >
                  {loggingOut ? "Signing out..." : "Log Out"}
                </button>
              </>
            ) : !loading ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="rounded-lg border border-slate-700 px-3 py-2.5 text-center text-sm font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                  onClick={(event) => {
                    event.preventDefault();
                    setMenuOpen(false);
                    openAuthModal("login", {
                      message: "Log in to access WebShield scanning and analytics.",
                    });
                  }}
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-center text-sm font-medium text-white transition hover:border-emerald-500/50 hover:text-emerald-300"
                  onClick={(event) => {
                    event.preventDefault();
                    setMenuOpen(false);
                    openAuthModal("register", {
                      message: "Create an account to unlock WebShield scanning and analytics.",
                    });
                  }}
                >
                  Register
                </Link>
              </div>
            ) : null}

            <ProtectedActionLink
              href="/tool"
              showLock
              onNavigate={() => setMenuOpen(false)}
              message="Please log in or register to run a website scan."
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Start Scan
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </ProtectedActionLink>
          </div>
        </nav>
      )}
    </header>
  );
}
