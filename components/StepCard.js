export default function StepCard({ stepNumber, title, description }) {
  return (
    <div className="relative flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 font-mono text-base font-bold text-emerald-400">
        {stepNumber}
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
        {description}
      </p>
    </div>
  );
}
