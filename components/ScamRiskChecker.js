"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { checkScamRisk, MAX_INPUT_LENGTH } from "@/lib";
import { useAuth } from "@/components/AuthProvider";

const GATE_MESSAGE = "Please log in or register to continue.";

const VERDICT_STYLES = {
  low: {
    label: "Low Risk",
    badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    score: "text-emerald-400",
    bar: "bg-emerald-500",
  },
  medium: {
    label: "Medium Risk",
    badge: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    score: "text-amber-400",
    bar: "bg-amber-500",
  },
  high: {
    label: "High Risk",
    badge: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    score: "text-rose-400",
    bar: "bg-rose-500",
  },
};

export default function ScamRiskChecker() {
  const { user, loading, openAuthModal } = useAuth();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const isLocked = loading || !user;
  const isOverLimit = input.length > MAX_INPUT_LENGTH;
  const verdictStyle = result ? VERDICT_STYLES[result.verdict] : null;

  function promptLogin(mode = "login") {
    openAuthModal(mode, {
      message: GATE_MESSAGE,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isLocked) {
      promptLogin("login");
      return;
    }

    const outcome = checkScamRisk(input);

    if ("error" in outcome) {
      setError(outcome.error);
      setResult(null);
      return;
    }

    setError("");
    setResult(outcome);
  }

  function handleClear() {
    setInput("");
    setError("");
    setResult(null);
  }

  return (
    <section
      id="scam-checker"
      className="border-b border-slate-800/80 bg-slate-900/30"
    >
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Scam Risk Scoring
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Analyze a suspicious message, email, or link
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Paste raw text or a URL below to evaluate urgency cues, credential
            requests, suspicious URLs, and sender mismatches using deterministic
            rules.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-[0_0_40px_rgba(16,185,129,0.05)] sm:p-6"
        >
          {!loading && isLocked && (
            <div className="mb-4 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-sm text-amber-200">
                <Lock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <span>{GATE_MESSAGE}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => promptLogin("login")}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-emerald-500/60 hover:text-emerald-300"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => promptLogin("register")}
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Register
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="scam-risk-input"
              className="text-sm font-medium text-slate-200"
            >
              Message text, email body, or URL
            </label>
            <span
              className={`font-mono text-xs ${
                isOverLimit ? "font-semibold text-rose-400" : "text-slate-400"
              }`}
              aria-live="polite"
            >
              {input.length.toLocaleString("en-US")} /{" "}
              {MAX_INPUT_LENGTH.toLocaleString("en-US")}
            </span>
          </div>

          <textarea
            id="scam-risk-input"
            name="message"
            rows={5}
            readOnly={isLocked}
            value={input}
            title={isLocked ? GATE_MESSAGE : undefined}
            onClick={() => {
              if (isLocked) promptLogin("login");
            }}
            onChange={(event) => {
              if (isLocked) {
                promptLogin("login");
                return;
              }
              setInput(event.target.value);
              if (error) setError("");
            }}
            placeholder={
              isLocked
                ? "Please log in or register to analyze suspicious text or links."
                : "Example: URGENT: Your account is suspended. Share your OTP or verify now at http://paypa1-verify.bit.ly/login"
            }
            className={`mt-2.5 w-full resize-y rounded-xl border bg-slate-950/80 px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none sm:text-base ${
              isLocked
                ? "cursor-pointer border-slate-800 text-slate-400"
                : isOverLimit
                  ? "border-rose-500/70 text-white focus:border-rose-400"
                  : "border-slate-700/80 text-white focus:border-emerald-500/70"
            }`}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Runs locally in your browser with no external API or AI calls.
            </p>
            <div className="flex items-center gap-2.5">
              {!isLocked && (input || result || error) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                title={isLocked ? GATE_MESSAGE : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  isLocked
                    ? "border border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                    : "bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:bg-emerald-400"
                }`}
              >
                {isLocked && <Lock className="h-4 w-4" aria-hidden="true" />}
                Analyze
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300"
            >
              {error}
            </div>
          )}
        </form>

        {result && verdictStyle && (
          <div
            aria-live="polite"
            className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Risk Score
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span
                    className={`font-mono text-4xl font-extrabold tabular-nums ${verdictStyle.score}`}
                  >
                    {result.riskScore}
                  </span>
                  <span className="font-mono text-sm text-slate-400">/ 100</span>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <span
                  className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-wide ${verdictStyle.badge}`}
                >
                  {verdictStyle.label} ({result.verdict})
                </span>
                <p className="font-mono text-xs text-slate-400">
                  normalizedInputLength:{" "}
                  <span className="text-slate-200">
                    {result.normalizedInputLength.toLocaleString("en-US")}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${verdictStyle.bar}`}
                style={{ width: `${result.riskScore}%` }}
              />
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-white">
                Matched Risk Signals
              </h3>
              {result.reasons.length > 0 ? (
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                  {result.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-emerald-300/90">
                  No deterministic scam indicators were detected in this input.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
