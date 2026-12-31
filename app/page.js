import QuickScanBox from "@/components/QuickScanBox";
import ScamRiskChecker from "@/components/ScamRiskChecker";
import FeatureCard from "@/components/FeatureCard";
import StepCard from "@/components/StepCard";
import HeroAuthButtons from "@/components/HeroAuthButtons";
import ProtectedActionLink from "@/components/ProtectedActionLink";

const FEATURES = [
  {
    badge: "TLS & HTTP",
    title: "SSL & Security Header Scanner",
    description:
      "Inspect HTTPS certificate health and detect missing browser protections that leave visitors exposed to attacks.",
    highlights: [
      "HTTPS & SSL/TLS certificate expiry and trust check",
      "Missing CSP, HSTS, and X-Frame-Options detection",
      "Plain-English fix tips for website owners",
    ],
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    badge: "0–100 Score",
    title: "Phishing & Blacklist Detection",
    description:
      "Score every website from 0 to 100 by checking suspicious URL tricks, lookalike domains, and known threat lists.",
    highlights: [
      "Clear Safe, Warning, or Vulnerable / High Risk status",
      "Typosquatting, raw IP, and deceptive link checks",
      "Blacklist lookups that catch HTTPS phishing sites",
    ],
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
    ),
  },
  {
    badge: "Insights",
    title: "Visual Analytics & Scam Reporting",
    description:
      "Explore interactive security trends, revisit past scans stored safely in the cloud, and flag suspicious domains for others.",
    highlights: [
      "Interactive ApexCharts risk and header trend charts",
      "Persistent Neon Postgres scan history and filters",
      "Moderated community scam reporting workflow",
    ],
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    stepNumber: "01",
    title: "Input URL or Domain Name",
    description:
      "Paste a full website link like https://example.com or a plain domain name like example.com into the scanner.",
  },
  {
    stepNumber: "02",
    title: "Inspect Vulnerabilities & Threats",
    description:
      "WebShield safely checks SSL/TLS status, missing security headers, phishing patterns, blacklists, and approved scam reports.",
  },
  {
    stepNumber: "03",
    title: "View Score, Vulnerabilities & Charts",
    description:
      "Get a 0–100 Trust Score, a clear risk status badge, detailed vulnerability findings, and visual analytics charts.",
  },
];

const SCORE_BANDS = [
  {
    range: "75–100",
    label: "Safe",
    dotClass: "bg-emerald-400",
    textClass: "text-emerald-300",
  },
  {
    range: "40–74",
    label: "Warning",
    dotClass: "bg-amber-400",
    textClass: "text-amber-300",
  },
  {
    range: "0–39",
    label: "Vulnerable / High Risk",
    dotClass: "bg-rose-400",
    textClass: "text-rose-300",
  },
];

export default function HomePage() {
  return (
    <main className="bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div
          aria-hidden="true"
          className="cyber-grid pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.18),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-300 sm:text-sm">
              <span
                className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                aria-hidden="true"
              />
              Website Vulnerability &amp; Scam Checker
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Check if a website is{" "}
              <span className="text-emerald-400">safe to trust</span> before you
              click.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              WebShield scans SSL/TLS certificates, missing security headers,
              phishing patterns, and blacklists to give you a clear 0–100 Trust
              Score and actionable security report.
            </p>
          </div>

          <HeroAuthButtons />

          <div className="mt-8">
            <QuickScanBox />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <ProtectedActionLink
              href="/tool"
              showLock
              message="Please log in or register to run a website scan."
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-6 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              Start Scan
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
            </ProtectedActionLink>
            <ProtectedActionLink
              href="/dashboard"
              showLock
              message="Please log in or register to view analytics."
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              View Analytics
            </ProtectedActionLink>
          </div>

          <div
            aria-label="Trust score risk levels"
            className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-3.5"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Trust Score:
            </span>
            {SCORE_BANDS.map((band) => (
              <span
                key={band.label}
                className="inline-flex items-center gap-2 text-xs font-medium sm:text-sm"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${band.dotClass}`}
                  aria-hidden="true"
                />
                <span className="font-mono text-white">{band.range}</span>
                <span className={band.textClass}>{band.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Scam Risk Scoring Section */}
      <ScamRiskChecker />

      {/* Features Section */}
      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Core Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything you need to evaluate a website
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Built for everyday internet users and website owners using safe,
            passive security checks.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="border-t border-slate-800/80 bg-slate-900/30"
      >
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-sm font-semibold uppercase tracking-wider text-emerald-400">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Three simple steps to verify any link
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Go from a suspicious link to a clear, visual safety report in
              seconds.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <StepCard key={step.stepNumber} {...step} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <ProtectedActionLink
              href="/tool"
              showLock
              message="Please log in or register to run a website scan."
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.28)] transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:text-base"
            >
              Start Scan Now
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
            </ProtectedActionLink>
          </div>
        </div>
      </section>
    </main>
  );
}
