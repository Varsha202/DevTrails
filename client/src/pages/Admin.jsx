import { useEffect, useState } from "react";
import api from "../api";
import MetricCard from "../components/MetricCard.jsx";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, u] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users")]);
        if (!cancelled) {
          setStats(s.data);
          setUsers(u.data.users || []);
        }
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.error || "Failed to load admin data");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 text-rose-200 p-6">{error}</div>
    );
  }

  if (!stats) {
    return <div className="text-slate-400 text-center py-20">Loading admin…</div>;
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Admin</h1>
        <p className="text-slate-400 mt-1">Pool health, fraud signals, and payouts (demo)</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total users" value={String(stats.totalUsers)} />
        <MetricCard title="Total claims" value={String(stats.totalClaims)} accent="amber" />
        <MetricCard title="Active weekly policies" value={String(stats.activeWeeklyPolicies)} />
        <MetricCard
          title="Weekly payouts (7d)"
          value={String(stats.weeklyPayoutsTotal)}
          hint="Paid claims only"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <h2 className="font-display font-semibold text-white">Fraud alerts</h2>
            <span className="text-xs text-slate-500">
              Review queue: {stats.claimsPendingReview} · Rejected: {stats.claimsRejected}
            </span>
          </div>
          <ul className="divide-y divide-slate-800 max-h-80 overflow-auto">
            {(stats.fraudAlerts || []).length === 0 && (
              <li className="px-6 py-8 text-slate-500 text-sm text-center">No ring alerts.</li>
            )}
            {(stats.fraudAlerts || []).map((a, i) => (
              <li key={i} className="px-6 py-4">
                <p className="text-amber-400 font-medium text-sm">{a.type}</p>
                <p className="text-slate-300 text-sm mt-1">{a.detail}</p>
                <p className="text-xs text-slate-500 mt-1 capitalize">Severity: {a.severity}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="font-display font-semibold text-white">Users (sample)</h2>
          </div>
          <ul className="divide-y divide-slate-800 max-h-80 overflow-auto text-sm">
            {users.map((u) => (
              <li key={u._id} className="px-6 py-3 flex justify-between gap-2">
                <div>
                  <p className="text-white">{u.name}</p>
                  <p className="text-slate-500 text-xs">{u.email}</p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <p className="font-mono truncate max-w-[120px]" title={u.deviceId}>
                    {u.deviceId}
                  </p>
                  {u.role === "admin" && <span className="text-shield-400">admin</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
