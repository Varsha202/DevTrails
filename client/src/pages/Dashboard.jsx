import { useCallback, useEffect, useState } from "react";
import api from "../api";
import MetricCard from "../components/MetricCard.jsx";
import MarketCrashProtection from "../components/MarketCrashProtection.jsx";

function riskLabel(level) {
  if (!level) return "—";
  const map = {
    low: { text: "Low", className: "text-emerald-400 bg-emerald-500/15" },
    medium: { text: "Medium", className: "text-amber-400 bg-amber-500/15" },
    high: { text: "High", className: "text-rose-400 bg-rose-500/15" },
  };
  const r = map[level] || map.medium;
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${r.className}`}>{r.text}</span>
  );
}

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [claims, setClaims] = useState([]);
  const [triggerMsg, setTriggerMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [u, p, c] = await Promise.all([
        api.get("/users/me"),
        api.get("/policies/active"),
        api.get("/claims"),
      ]);
      setMe(u.data);
      setPolicy(p.data.policy);
      setClaims(c.data.claims || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function runTriggers() {
    setTriggerMsg("");
    try {
      const { data } = await api.post("/claims/run-triggers");
      const n = data.claimsCreated?.length || 0;
      setTriggerMsg(
        n > 0
          ? `Parametric check: ${n} new claim(s). Snapshot: rain ${data.snapshot?.rainfallMm}mm, AQI ${data.snapshot?.aqi}, curfew ${data.snapshot?.curfew}.`
          : `Parametric check: no new claims (thresholds not met or duplicate window). Rain ${data.snapshot?.rainfallMm}mm, AQI ${data.snapshot?.aqi}.`
      );
      await load();
    } catch (e) {
      setTriggerMsg(e.response?.data?.error || "Trigger run failed");
    }
  }

  if (loading && !me) {
    return (
      <div className="text-slate-400 text-center py-20">Loading your shield…</div>
    );
  }

  const risk = me?.riskLevel;
  const alerts = me?.disruptionAlerts || [];
  const protectedCap = policy?.earningsProtectedCap ?? 0;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Weekly income shield · AI risk tier · Automated disruption payouts
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active weekly plan"
          value={policy ? `${policy.planName}` : "None"}
          hint={policy ? `Premium ${policy.premium}/wk · ends ${new Date(policy.weeklyEnd).toLocaleDateString()}` : "Subscribe under Weekly plan"}
        />
        <div className="rounded-2xl bg-slate-900/80 border border-shield-500/30 p-5">
          <p className="text-slate-500 text-sm font-medium">Risk level (AI)</p>
          <div className="mt-3">{riskLabel(risk)}</div>
          <p className="mt-2 text-xs text-slate-500">From zone + delivery activity (simulated)</p>
        </div>
        <MetricCard
          title="Earnings protected (cap)"
          value={policy ? `Up to ${protectedCap}` : "—"}
          hint="Weekly income-loss cover only (demo caps)"
        />
        <MetricCard
          title="Claims (all time)"
          value={String(claims.length)}
          hint="Auto-created when parametric triggers fire"
          accent="amber"
        />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Parametric engine</h2>
            <p className="text-sm text-slate-400 mt-1">
              Rain &gt; 40mm, AQI &gt; 300, or curfew → auto claim with payout = hourlyRate × hoursLost
            </p>
          </div>
          <button
            type="button"
            onClick={runTriggers}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-shield-600 hover:bg-shield-500 text-white font-semibold text-sm transition"
          >
            Run disruption check
          </button>
        </div>
        {triggerMsg && (
          <p className="mt-4 text-sm text-slate-300 border-t border-slate-800 pt-4">{triggerMsg}</p>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="font-display font-semibold text-white">Current disruption alerts</h2>
          </div>
          <ul className="divide-y divide-slate-800 max-h-72 overflow-auto">
            {alerts.length === 0 && (
              <li className="px-6 py-8 text-slate-500 text-sm text-center">No active alerts for your zone.</li>
            )}
            {alerts.map((a, i) => (
              <li key={i} className="px-6 py-4">
                <p className="text-white font-medium capitalize">{a.type}</p>
                <p className="text-sm text-slate-400 mt-1">{a.message}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="font-display font-semibold text-white">Claim history</h2>
          </div>
          <ul className="divide-y divide-slate-800 max-h-72 overflow-auto">
            {claims.length === 0 && (
              <li className="px-6 py-8 text-slate-500 text-sm text-center">No claims yet.</li>
            )}
            {claims.map((cl) => (
              <li key={cl._id} className="px-6 py-4 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-white capitalize">{cl.triggerType.replace(/_/g, " ")}</span>
                  <span className="text-shield-400 font-mono">{cl.payout}</span>
                </div>
                <p className="text-slate-500 mt-1">
                  {cl.hoursLost}h lost · fraud {cl.fraudDecision} ({cl.fraudScore}) · {cl.status}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <MarketCrashProtection />
    </div>
  );
}
