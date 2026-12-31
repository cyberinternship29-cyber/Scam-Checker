"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";

const DEFAULT_GATE_MESSAGE = "Please log in or register to continue.";

function getSafeRedirectPath(value) {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return null;
}

const AuthContext = createContext({
  user: null,
  loading: true,
  setUser: () => {},
  refreshAuth: async () => {},
  logout: async () => {},
  authModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  requireAuth: () => false,
});

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [authModalMessage, setAuthModalMessage] = useState(DEFAULT_GATE_MESSAGE);
  const [pendingRedirect, setPendingRedirect] = useState(null);
  const [pendingCallback, setPendingCallback] = useState(null);

  const refreshAuth = useCallback(async () => {
    try {
      const response = await fetch("/api/me", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      setUser(data?.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch("/api/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!active) return;

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();
        if (active) {
          setUser(data?.user ?? null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      active = false;
    };
  }, []);

  const openAuthModal = useCallback((mode = "login", options = {}) => {
    setAuthModalMode(mode === "register" ? "register" : "login");
    setAuthModalMessage(options?.message || DEFAULT_GATE_MESSAGE);
    setPendingRedirect(getSafeRedirectPath(options?.redirectTo));
    setPendingCallback(() =>
      typeof options?.onSuccess === "function" ? options.onSuccess : null
    );
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingRedirect(null);
    setPendingCallback(null);
  }, []);

  const handleAuthSuccess = useCallback(
    (authenticatedUser) => {
      setUser(authenticatedUser);
      const callback = pendingCallback;
      const redirectTo = pendingRedirect;

      setAuthModalOpen(false);
      setPendingCallback(null);
      setPendingRedirect(null);

      if (callback) {
        callback(authenticatedUser);
      }

      if (redirectTo) {
        router.push(redirectTo);
      }
    },
    [pendingCallback, pendingRedirect, router]
  );

  /**
   * Gate any UI interaction behind authentication.
   * Returns true if the user is authenticated (and runs `onAllowed` if given),
   * or false while opening the Authentication Modal.
   */
  const requireAuth = useCallback(
    (onAllowed, options = {}) => {
      if (!loading && user) {
        if (typeof onAllowed === "function") {
          onAllowed(user);
        }
        return true;
      }

      openAuthModal(options?.mode || "login", {
        message: options?.message || DEFAULT_GATE_MESSAGE,
        redirectTo: options?.redirectTo,
        onSuccess: typeof onAllowed === "function" ? onAllowed : options?.onSuccess,
      });
      return false;
    },
    [loading, user, openAuthModal]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setUser,
        refreshAuth,
        logout,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        requireAuth,
      }}
    >
      {children}
      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        message={authModalMessage}
        onModeChange={setAuthModalMode}
        onClose={closeAuthModal}
        onSuccess={handleAuthSuccess}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
