/**
 * Product highlight: resilience against coordinated fraud / GPS abuse (simulated).
 */
export default function MarketCrashProtection() {
  return (
    <section className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 to-slate-900 p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            Important feature
          </p>
          <h2 className="font-display text-2xl font-bold text-white">Market Crash Protection</h2>
          <p className="text-slate-400 mt-2 max-w-xl">
            When external shocks hit gig markets, bad actors may try to game payouts. PayShield layers
            automated checks so legitimate delivery partners keep trust in the pool.
          </p>
        </div>
        <div className="shrink-0 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-medium">
          Multi-layer validation
        </div>
      </div>
      <ul className="mt-6 grid sm:grid-cols-3 gap-4 text-sm">
        <li className="rounded-xl bg-slate-950/50 border border-slate-800 p-4">
          <h3 className="font-semibold text-white mb-1">GPS spoofing detection</h3>
          <p className="text-slate-400">
            Mock engine flags static or implausible location patterns before auto-approving claims.
          </p>
        </li>
        <li className="rounded-xl bg-slate-950/50 border border-slate-800 p-4">
          <h3 className="font-semibold text-white mb-1">Multi-layer validation</h3>
          <p className="text-slate-400">
            Parametric triggers, fraud scoring, and manual review queues work together—not a single
            signal.
          </p>
        </li>
        <li className="rounded-xl bg-slate-950/50 border border-slate-800 p-4">
          <h3 className="font-semibold text-white mb-1">Fraud prevention</h3>
          <p className="text-slate-400">
            Shared devices and inactive accounts increase scores; severe cases auto-reject with audit
            metadata.
          </p>
        </li>
      </ul>
    </section>
  );
}
