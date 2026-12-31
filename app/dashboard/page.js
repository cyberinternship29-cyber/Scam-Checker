import ProtectedRoute from "@/components/ProtectedRoute";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-white">Analytics Dashboard</h1>
        <p className="mt-2 text-slate-400">
          Placeholder page for WebShield charts and safety analytics.
        </p>
      </main>
    </ProtectedRoute>
  );
}
