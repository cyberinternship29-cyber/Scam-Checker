"use client";

import { useEffect } from "react";
import { Lock, X } from "lucide-react";
import LoginForm from "@/components/LoginForm";
import RegisterForm from "@/components/RegisterForm";

export default function AuthModal({
  open,
  mode,
  message,
  onModeChange,
  onClose,
  onSuccess,
}) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const isLogin = mode !== "register";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close authentication modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />

      {/* Modal Panel */}
      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 p-6 shadow-[0_0_60px_rgba(16,185,129,0.14)] sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 text-slate-400 transition hover:border-slate-500 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h2
            id="auth-modal-title"
            className="mt-4 text-xl font-bold tracking-tight text-white"
          >
            {isLogin ? "Log in to continue" : "Create your account"}
          </h2>

          <p className="mt-1.5 text-sm text-slate-400">
            {message || "Please log in or register to continue."}
          </p>
        </div>

        {/* Mode Toggle Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            onClick={() => onModeChange("login")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              isLogin
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            onClick={() => onModeChange("register")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              !isLogin
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        <div className="mt-5">
          {isLogin ? (
            <LoginForm
              embedded
              onSuccess={onSuccess}
              onSwitchMode={() => onModeChange("register")}
            />
          ) : (
            <RegisterForm
              embedded
              onSuccess={onSuccess}
              onSwitchMode={() => onModeChange("login")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
