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

export default function LoginForm({
  embedded = false,
  onSuccess,
  onSwitchMode,
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data?.error || "Invalid email or password.");
        return;
      }

      setUser(data.user);

      if (typeof onSuccess === "function") {
        onSuccess(data.user);
        return;
      }

      router.push(getSafeNextFromLocation());
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const formClassName = embedded
    ? ""
    : "rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-[0_0_40px_rgba(16,185,129,0.06)] sm:p-8";

  const idPrefix = embedded ? "modal-login" : "login";

  return (
    <form onSubmit={handleSubmit} noValidate className={formClassName}>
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
            aria-describedby={fieldErrors.email ? `${idPrefix}-email-error` : undefined}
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
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="Enter your password"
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
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.22)] transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Signing In..." : "Log In"}
      </button>

      <p className="mt-5 text-center text-sm text-slate-400">
        New to WebShield?{" "}
        {typeof onSwitchMode === "function" ? (
          <button
            type="button"
            onClick={onSwitchMode}
            className="font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            Create an account
          </button>
        ) : (
          <Link
            href="/register"
            className="font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            Create an account
          </Link>
        )}
      </p>
    </form>
  );
}
