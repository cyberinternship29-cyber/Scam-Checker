"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const BLOCKED_SCHEME_PATTERN = /^(javascript|data|file|ftp|blob|vbscript):/i;

export default function QuickScanBox() {
  const router = useRouter();
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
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
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-2.5 shadow-[0_0_40px_rgba(16,185,129,0.08)] transition focus-within:border-emerald-500/70 focus-within:shadow-[0_0_40px_rgba(16,185,129,0.16)] sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3 px-3 py-1.5">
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
          <input
            id="quick-scan-input"
            name="target"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={target}
            onChange={(event) => {
              setTarget(event.target.value);
              if (error) setError("");
            }}
            placeholder="Enter URL or domain (e.g., example.com or https://example.com)"
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:text-base"
        >
          Analyze Site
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
        </button>
      </div>

      {error ? (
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
