import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import ProtectedActionLink from "@/components/ProtectedActionLink";

const FOOTER_LINKS = [
  { href: "/#features", label: "Features", protected: false },
  { href: "/#how-it-works", label: "How It Works", protected: false },
  { href: "/tool", label: "Scanner Tool", protected: true },
  { href: "/dashboard", label: "Analytics", protected: true },
  { href: "/history", label: "History", protected: true },
  { href: "/login", label: "Sign In", protected: false },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/90 bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
            >
              <BrandMark className="h-8 w-8" />
              <span>
                Web<span className="text-emerald-400">Shield</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Website Vulnerability &amp; Scam Checker built to help users and
              site owners spot missing security headers, weak TLS, and phishing
              risks before trusting a link.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-3"
          >
            {FOOTER_LINKS.map((link) =>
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
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800/80 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2026 WebShield. Passive security checks only.
          </p>
          <p>
            Built with guidance from{" "}
            <span className="font-semibold text-emerald-400">Root Acess</span>{" "}
            and{" "}
            <span className="font-semibold text-emerald-400">
              AZDeploy Academy
            </span>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
