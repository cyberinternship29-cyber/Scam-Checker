import ProtectedRoute from "@/components/ProtectedRoute";

export default function ToolPage() {
  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-white">Website Scanner Tool</h1>
        <p className="mt-2 text-slate-400">
          Placeholder page for the WebShield URL and domain scanner.
        </p>
      </main>
    </ProtectedRoute>
  );
}
