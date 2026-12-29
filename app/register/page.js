import RegisterForm from "@/components/RegisterForm";

export const metadata = {
  title: "Create Account — WebShield",
  description: "Register a WebShield account to manage scans and stay protected.",
};

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center overflow-hidden px-4 py-16 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)]"
      />

      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            WebShield Account
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Register with your email and a strong password.
          </p>
        </div>

        <RegisterForm />
      </div>
    </main>
  );
}
