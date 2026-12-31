"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const BLOCKED_SCHEME_PATTERN = /^(javascript|data|file|ftp|blob|vbscript):/i;
const GATE_MESSAGE = "Please log in or register to continue.";

export default function QuickScanBox() {
  const router = useRouter();
  const { user, loading, openAuthModal } = useAuth();
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  const isLocked = loading || !user;

  function promptLogin(mode = "login") {
    openAuthModal(mode, {
      message: GATE_MESSAGE,
      redirectTo: "/tool",
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isLocked) {
      promptLogin("login");
      return;
    }

    const cleaned = target.trim();

    if (!cleaned) {
      setError("Please enter a website URL or domain name (e.g., example.com).");
      return;
    }

    if (cleaned.length > 2048) {
      setError("Input is too long. Please enter a shorter URL or domain name.");
      return;
    }

    if (BLOCKED_SCHEME_PATTERN.test(cleaned)) {
      setError("Only web URLs (http:// or https://) and domain names are supported.");
      return;
    }

    setError("");
    router.push(`/tool?target=${encodeURIComponent(cleaned)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-2xl"
      noValidate
    >
      <label htmlFor="quick-scan-input" className="sr-only">
        Website URL or domain name
      </label>
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-2.5 transition sm:flex-row sm:items-center ${
          isLocked
            ? "border-slate-700/70 bg-slate-900/60"
            : "border-slate-700/80 bg-slate-900/90 shadow-[0_0_40px_rgba(16,185,129,0.08)] focus-within:border-emerald-500/70 focus-within:shadow-[0_0_40px_rgba(16,185,129,0.16)]"
        }`}
      >
        <div className="flex flex-1 items-center gap-3 px-3 py-1.5">
          {isLocked ? (
            <Lock
              className="h-5 w-5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0 text-emerald-400"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          )}
          <input
            id="quick-scan-input"
            name="target"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            readOnly={isLocked}
            value={target}
            title={isLocked ? GATE_MESSAGE : undefined}
            onClick={() => {
              if (isLocked) promptLogin("login");
            }}
            onChange={(event) => {
              if (isLocked) {
                promptLogin("login");
                return;
              }
              setTarget(event.target.value);
              if (error) setError("");
            }}
            placeholder={
              isLocked
                ? "Log in or register to scan any URL or domain..."
                : "Enter URL or domain (e.g., example.com or https://example.com)"
            }
            className={`w-full bg-transparent text-sm placeholder:text-slate-400 focus:outline-none sm:text-base ${
              isLocked ? "cursor-pointer text-slate-400" : "text-white"
            }`}
          />
        </div>
        <button
          type="submit"
          title={isLocked ? GATE_MESSAGE : undefined}
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:text-base ${
            isLocked
              ? "border border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
              : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
          }`}
        >
          {isLocked && <Lock className="h-4 w-4" aria-hidden="true" />}
          Analyze Site
          {!isLocked && (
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
          )}
        </button>
      </div>

      {isLocked && !loading ? (
        <p className="mt-2.5 text-center text-xs text-slate-400 sm:text-sm">
          {GATE_MESSAGE}{" "}
          <button
            type="button"
            onClick={() => promptLogin("login")}
            className="font-semibold text-emerald-400 underline-offset-2 hover:underline"
          >
            Log In
          </button>{" "}
          or{" "}
          <button
            type="button"
            onClick={() => promptLogin("register")}
            className="font-semibold text-emerald-400 underline-offset-2 hover:underline"
          >
            Register
          </button>
          .
        </p>
      ) : error ? (
        <p role="alert" className="mt-2.5 text-center text-sm font-medium text-rose-400">
          {error}
        </p>
      ) : (
        <p className="mt-2.5 text-center text-xs text-slate-400 sm:text-sm">
          Accepts plain domains like{" "}
          <span className="font-mono text-emerald-400">example.com</span> or full
          links like{" "}
          <span className="font-mono text-emerald-400">https://example.com</span>
          .
        </p>
      )}
    </form>
  );
}
