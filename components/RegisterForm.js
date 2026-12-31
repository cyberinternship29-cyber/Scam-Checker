"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

function getSafeNextFromLocation() {
  if (typeof window === "undefined") {
    return "/";
  }
  const next = new URLSearchParams(window.location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/";
}

export default function RegisterForm({
  embedded = false,
  onSuccess,
  onSwitchMode,
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email,
          password,
          displayName: displayName.trim() ? displayName : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data?.error || "Unable to create account.");
        return;
      }

      setPassword("");

      // If /api/register created a session cookie, unlock the app immediately.
      if (data.authenticated && data.user) {
        setUser(data.user);

        if (typeof onSuccess === "function") {
          onSuccess(data.user);
          return;
        }

        router.push(getSafeNextFromLocation());
        return;
      }

      setCreatedUser(data.user);
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const cardClassName = embedded
    ? ""
    : "rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-[0_0_40px_rgba(16,185,129,0.06)] sm:p-8";

  const idPrefix = embedded ? "modal-register" : "register";

  if (createdUser) {
    return (
      <div
        className={
          embedded
            ? "py-2"
            : "rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-6 shadow-[0_0_40px_rgba(16,185,129,0.08)] sm:p-8"
        }
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h2 className="mt-4 text-xl font-bold text-white">Account created</h2>
        <p className="mt-2 text-sm text-slate-300">
          Your WebShield account is ready. You can now sign in.
        </p>

        <dl className="mt-5 space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-slate-400">Email</dt>
            <dd className="font-mono text-emerald-300">{createdUser.email}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-slate-400">Display Name</dt>
            <dd className="text-slate-100">
              {createdUser.displayName ?? "Not provided"}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          {typeof onSwitchMode === "function" ? (
            <button
              type="button"
              onClick={onSwitchMode}
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Go to Log In
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Go to Log In
              </Link>
              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                Back Home
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cardClassName}>
      {formError && !Object.keys(fieldErrors).length && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300"
        >
          {formError}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-sm font-medium text-slate-200"
          >
            Email
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? `${idPrefix}-email-error` : undefined
            }
            className={`mt-1.5 w-full rounded-xl border bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
              fieldErrors.email
                ? "border-rose-500/70 focus:border-rose-400"
                : "border-slate-700/80 focus:border-emerald-500/70"
            }`}
          />
          {fieldErrors.email && (
            <p
              id={`${idPrefix}-email-error`}
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-400"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-password`}
            className="block text-sm font-medium text-slate-200"
          >
            Password
          </label>
          <input
            id={`${idPrefix}-password`}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="At least 8 characters with letters and numbers"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? `${idPrefix}-password-error` : undefined
            }
            className={`mt-1.5 w-full rounded-xl border bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
              fieldErrors.password
                ? "border-rose-500/70 focus:border-rose-400"
                : "border-slate-700/80 focus:border-emerald-500/70"
            }`}
          />
          {fieldErrors.password && (
            <p
              id={`${idPrefix}-password-error`}
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-400"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-display-name`}
              className="block text-sm font-medium text-slate-200"
            >
              Display Name
            </label>
            <span className="text-xs text-slate-500">Optional</span>
          </div>
          <input
            id={`${idPrefix}-display-name`}
            name="displayName"
            type="text"
            autoComplete="name"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (fieldErrors.displayName) {
                setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
              }
            }}
            placeholder="Alex Rivera"
            aria-invalid={Boolean(fieldErrors.displayName)}
            aria-describedby={
              fieldErrors.displayName
                ? `${idPrefix}-display-name-error`
                : undefined
            }
            className={`mt-1.5 w-full rounded-xl border bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
              fieldErrors.displayName
                ? "border-rose-500/70 focus:border-rose-400"
                : "border-slate-700/80 focus:border-emerald-500/70"
            }`}
          />
          {fieldErrors.displayName && (
            <p
              id={`${idPrefix}-display-name-error`}
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-400"
            >
              {fieldErrors.displayName}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.22)] transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Creating Account..." : "Create Account"}
      </button>

      <p className="mt-5 text-center text-sm text-slate-400">
        Already have an account?{" "}
        {typeof onSwitchMode === "function" ? (
          <button
            type="button"
            onClick={onSwitchMode}
            className="font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            Log In
          </button>
        ) : (
          <Link
            href="/login"
            className="font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            Log In
          </Link>
        )}
      </p>
    </form>
  );
}
