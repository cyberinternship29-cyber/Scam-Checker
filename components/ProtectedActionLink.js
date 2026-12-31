"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

/**
 * Link wrapper that gates navigation behind authentication.
 * When signed out, clicking opens the Auth Modal instead of navigating,
 * and remembers the intended destination so the user goes straight there
 * after logging in or registering.
 */
export default function ProtectedActionLink({
  href,
  children,
  className = "",
  showLock = false,
  message = "Please log in or register to continue.",
  onNavigate,
}) {
  const { user, loading, openAuthModal } = useAuth();

  function handleClick(event) {
    if (loading || !user) {
      event.preventDefault();
      if (onNavigate) onNavigate();
      openAuthModal("login", {
        message,
        redirectTo: href,
      });
      return;
    }

    if (onNavigate) onNavigate();
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      title={!loading && !user ? message : undefined}
      className={className}
    >
      {children}
      {showLock && !loading && !user && (
        <Lock className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
      )}
    </Link>
  );
}
