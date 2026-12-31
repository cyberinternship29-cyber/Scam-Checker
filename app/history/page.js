import ProtectedRoute from "@/components/ProtectedRoute";

export default function HistoryPage() {
  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-white">Scan History</h1>
        <p className="mt-2 text-slate-400">
          Placeholder page for past website scans and reports.
        </p>
      </main>
    </ProtectedRoute>
  );
}
