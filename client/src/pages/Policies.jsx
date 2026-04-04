import { useEffect, useState } from "react";
import api from "../api";

const LOCATIONS = [
  { value: "Safe-City-Central", label: "Safe area" },
  { value: "Mumbai-Flood-Zone", label: "Flood-prone" },
  { value: "Delhi-Pollution-Belt", label: "Pollution belt" },
  { value: "Curfew-Test-District", label: "Curfew demo zone" },
];

export default function Policies() {
  const [location, setLocation] = useState("Safe-City-Central");
  const [deliveries, setDeliveries] = useState(12);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.post("/policies/preview", { location, deliveryCount: deliveries });
        if (!cancelled) setPreview(data);
      } catch {
        if (!cancelled) setPreview(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, deliveries]);

  async function subscribe() {
    setMessage("");
    setLoading(true);
    try {
      const { data } = await api.post("/policies", {
        location,
        deliveryCountLastWeek: deliveries,
      });
      setMessage(`Active: ${data.policy.planName} — premium ${data.policy.premium}/week (${data.policy.riskLevel} risk).`);
    } catch (e) {
      setMessage(e.response?.data?.error || "Could not create policy");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Weekly plan</h1>
        <p className="text-slate-400 mt-1">
          Premium is dynamic: low = 10, medium = 20, high = 30 (simulated AI risk from zone +
          activity).
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Work zone</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
          >
            {LOCATIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Deliveries last week (mock)</label>
          <input
            type="number"
            min={0}
            value={deliveries}
            onChange={(e) => setDeliveries(Number(e.target.value))}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
          />
        </div>

        {preview && (
          <div className="rounded-xl bg-slate-950 border border-shield-500/30 p-4 mt-2">
            <p className="text-slate-400 text-sm">Estimated tier</p>
            <p className="text-2xl font-display font-bold text-white mt-1 capitalize">
              {preview.riskLevel} risk
            </p>
            <p className="text-shield-400 text-lg font-semibold mt-2">Premium: {preview.premium} / week</p>
          </div>
        )}

        <button
          type="button"
          onClick={subscribe}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-shield-600 hover:bg-shield-500 disabled:opacity-50 text-white font-semibold"
        >
          {loading ? "Saving…" : "Activate weekly shield"}
        </button>
        {message && <p className="text-sm text-slate-300">{message}</p>}
      </div>

      <p className="text-xs text-slate-600 text-center">
        Income loss only · Claims are automated when mock weather crosses thresholds · Fraud module may
        send claims to review or reject.
      </p>
    </div>
  );
}
