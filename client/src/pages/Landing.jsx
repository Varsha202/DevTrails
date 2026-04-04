import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-2xl text-center">
        <p className="text-shield-400 font-medium text-sm uppercase tracking-wide mb-3">
          Parametric income insurance
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
          PayShield AI
        </h1>
        <p className="mt-4 text-lg text-slate-400">
          Protect gig delivery earnings from rain, pollution spikes, and curfews—with AI risk scoring,
          automated triggers, and fraud-aware payouts.
        </p>
        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          <Link
            to="/signup"
            className="px-6 py-3 rounded-xl bg-shield-600 hover:bg-shield-500 text-white font-semibold transition"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl border border-slate-600 text-slate-200 hover:bg-slate-800 font-semibold transition"
          >
            Log in
          </Link>
        </div>
        <p className="mt-12 text-slate-600 text-sm">
          Weekly plans only · No asset cover—pure income loss · Demo data & simulated AI
        </p>
      </div>
    </div>
  );
}
