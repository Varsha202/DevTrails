export default function MetricCard({ title, value, hint, accent = "shield" }) {
  const border =
    accent === "amber"
      ? "border-amber-500/30"
      : accent === "rose"
        ? "border-rose-500/30"
        : "border-shield-500/30";
  return (
    <div className={`rounded-2xl bg-slate-900/80 border ${border} p-5`}>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="mt-2 font-display text-2xl font-bold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
