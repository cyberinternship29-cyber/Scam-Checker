"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

/**
 * Client-side defense-in-depth route guard.
 * Server-side redirects are handled by proxy.js; this component handles
 * client transitions and immediate redirects if a user logs out while
 * viewing a protected page.
 */
export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      const target = pathname ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
      router.replace(target);
    }
  }, [loading, user, pathname, router]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-2xl items-center justify-center px-6 py-16">
        <p className="text-sm font-medium text-slate-400">Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return children;
}
