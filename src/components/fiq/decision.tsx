import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { fmtPct, fmtRate, fmtUsd } from "@/lib/fiq/engine";
import type { CostBreakdown, Recommendation } from "@/lib/fiq/types";
import { Btn, DemoBadge, FitBadge, Meter, Panel, RiskBadge, ScoreRing, Table } from "./ui";

const toneRing: Record<Recommendation["tone"], string> = {
  positive: "border-fiq-pos/50 bg-fiq-pos/10 text-fiq-pos",
  warning: "border-fiq-warn/50 bg-fiq-warn/10 text-fiq-warn",
  critical: "border-fiq-crit/60 bg-fiq-crit/10 text-fiq-crit",
  neutral: "border-fiq-accent/50 bg-fiq-accent/10 text-fiq-accent",
};

export function RecommendationCard({
  rec,
  compact = false,
  onSave,
}: {
  rec: Recommendation;
  compact?: boolean;
  onSave?: () => void;
}) {
  return (
    <Panel
      title="AI Charter Decision"
      subtitle="Recommendation from the prototype forecasting + optimisation engines"
      right={<DemoBadge />}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <div className={cn("rounded-md border p-4", toneRing[rec.tone])}>
            <p className="fiq-mono opacity-80">Recommended action</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">{rec.label}</p>
            <p className="mt-2 text-sm text-fiq-text/90">{rec.headline}</p>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Vessel" value={rec.vessel.vessel.name} />
            <Stat label="Entry window" value={`${rec.forecast.entryWindow.start} – ${rec.forecast.entryWindow.end}`} />
            <Stat label="Expected rate" value={fmtRate(rec.forecast.horizonRate)} />
            <Stat label="Expected saving" value={fmtPct(rec.savingsPct)} />
            <Stat label="Confidence" value={`${rec.forecast.confidence}%`} />
            <Stat label="Total cost" value={fmtUsd(rec.cost.total)} />
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <RiskBadge severity={rec.risk.severity} />
            <FitBadge status={rec.vessel.fit.status} />
            <span className="fiq-mono rounded border border-fiq-border px-2 py-1 text-fiq-muted">
              {rec.forecast.regime}
            </span>
          </div>
          {!compact && (
            <div className="fiq-no-print mt-4 flex flex-wrap gap-2">
              <Btn variant="outline" asChild={false}>
                <Link to="/freightiq/app/forecast">View analysis</Link>
              </Btn>
              <Btn variant="outline">
                <Link to="/freightiq/app/vessels">Compare vessels</Link>
              </Btn>
              <Btn variant="outline">
                <Link to="/freightiq/app/simulator">Simulate scenario</Link>
              </Btn>
              {onSave && <Btn onClick={onSave}>Save decision</Btn>}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <ScoreRing score={rec.score.overall} />
          <div className="grid gap-2 sm:grid-cols-2">
            <Meter label="Economic opportunity" value={rec.score.economic} tone="positive" suffix="" />
            <Meter label="Port / vessel fit" value={rec.score.portFit} tone="accent" />
            <Meter label="Forecast confidence" value={rec.score.confidence} tone="accent" />
            <Meter label="Operational efficiency" value={rec.score.operational} tone="warning" />
            <Meter label="Risk headroom" value={rec.score.risk} tone="positive" />
          </div>
          <WhyList rec={rec} />
        </div>
      </div>
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-fiq-border bg-fiq-panel2/60 px-3 py-2">
      <dt className="fiq-mono text-fiq-muted">{label}</dt>
      <dd className="fiq-num mt-0.5 font-medium">{value}</dd>
    </div>
  );
}

export function WhyList({ rec }: { rec: Recommendation }) {
  return (
    <div className="rounded-md border border-fiq-border bg-fiq-panel2/40 p-3">
      <p className="fiq-mono text-fiq-muted">Why this recommendation?</p>
      <ol className="mt-2 space-y-1.5 text-sm">
        {rec.reasons.map((r, i) => (
          <li key={r} className="flex gap-2">
            <span className="fiq-num text-fiq-accent">{i + 1}.</span>
            <span className="text-fiq-text/90">{r}</span>
          </li>
        ))}
      </ol>
      {rec.cautions.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-t border-fiq-border pt-3 text-sm text-fiq-warn">
          {rec.cautions.map((c) => (
            <li key={c} className="flex gap-2">
              <span aria-hidden>!</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ExplanationTree({ rec }: { rec: Recommendation }) {
  return (
    <ol className="space-y-0">
      {rec.tree.map((step, i) => (
        <li key={step} className="relative pl-6">
          <span
            aria-hidden
            className={cn(
              "absolute left-1.5 top-2 h-2 w-2 rounded-full",
              i === rec.tree.length - 2 ? "bg-fiq-accent" : "bg-fiq-border",
            )}
          />
          {i < rec.tree.length - 1 && (
            <span aria-hidden className="absolute left-[0.55rem] top-4 h-full w-px bg-fiq-border" />
          )}
          <p className={cn("pb-4 text-sm", i === rec.tree.length - 2 ? "font-semibold text-fiq-accent" : "text-fiq-text/90")}>
            {step}
          </p>
        </li>
      ))}
    </ol>
  );
}

const COST_ROWS: { key: keyof CostBreakdown; label: string }[] = [
  { key: "freight", label: "Base freight (hire + bunkers)" },
  { key: "portCost", label: "Port costs (load + discharge)" },
  { key: "waiting", label: "Waiting / queue cost" },
  { key: "idle", label: "Idle time" },
  { key: "repositioning", label: "Repositioning / ballast" },
  { key: "handling", label: "Cargo handling" },
  { key: "riskPremium", label: "Risk premium" },
  { key: "delayImpact", label: "Delay impact (urgency)" },
];

export function CostWaterfall({ cost, compareTotal }: { cost: CostBreakdown; compareTotal?: number }) {
  const max = Math.max(...COST_ROWS.map((r) => cost[r.key] as number));
  return (
    <div className="space-y-2">
      {COST_ROWS.map((r) => {
        const v = cost[r.key] as number;
        return (
          <div key={r.key} className="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-3">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-fiq-muted">{r.label}</span>
              </div>
              <div className="mt-1 h-2 w-full rounded bg-fiq-panel2">
                <div
                  className="h-full rounded bg-fiq-accent/70 transition-[width] duration-500"
                  style={{ width: `${max ? (v / max) * 100 : 0}%` }}
                />
              </div>
            </div>
            <span className="fiq-num text-right text-sm">{fmtUsd(v)}</span>
          </div>
        );
      })}
      <div className="flex items-center justify-between border-t border-fiq-border pt-3 text-sm font-semibold">
        <span>Total expected logistics cost</span>
        <span className="fiq-num">{fmtUsd(cost.total)}</span>
      </div>
      <div className="flex items-center justify-between text-xs text-fiq-muted">
        <span>Cost per MT · voyage days</span>
        <span className="fiq-num">
          ${cost.perMt.toFixed(2)}/MT · {cost.voyageDays} d
        </span>
      </div>
      {compareTotal != null && (
        <div className="flex items-center justify-between rounded border border-fiq-pos/40 bg-fiq-pos/10 px-3 py-2 text-sm text-fiq-pos">
          <span>vs current strategy ({fmtUsd(compareTotal)})</span>
          <span className="fiq-num">{fmtUsd(compareTotal - cost.total)} saved</span>
        </div>
      )}
      <p className="text-xs text-fiq-muted">
        Demo financial values are illustrative and derived from the seeded dataset.
      </p>
    </div>
  );
}

export function StrategyTable({ rec }: { rec: Recommendation }) {
  return (
    <Table head={["Strategy", "Expected rate", "Expected cost", "Saving", "Risk", "Confidence", "Feasibility", "Contract"]}>
      {rec.strategies.map((s) => {
        const active =
          (rec.action === "wait" && s.id === "wait") ||
          (["partial-charter", "multi-voyage"].includes(rec.action) && s.id === "partial-charter") ||
          (["charter-now", "lock-in-rate", "negotiate"].includes(rec.action) && s.id === "charter-now");
        return (
          <tr key={s.id} className={cn("border-b border-fiq-border/60", active && "bg-fiq-accent/10")}>
            <td className="px-3 py-3">
              <p className="font-medium">{s.title}</p>
              <p className="mt-1 max-w-md text-xs text-fiq-muted">{s.reasoning}</p>
            </td>
            <td className="fiq-num px-3">{fmtRate(s.expectedRate)}</td>
            <td className="fiq-num px-3">{fmtUsd(s.expectedCost)}</td>
            <td className="fiq-num px-3">{fmtPct(s.savingsPct)}</td>
            <td className="px-3">
              <RiskBadge severity={s.risk} label={s.risk} />
            </td>
            <td className="fiq-num px-3">{s.confidence}%</td>
            <td className="px-3 text-xs">{s.feasibility}</td>
            <td className="fiq-num px-3">{s.contractMonths} mo</td>
          </tr>
        );
      })}
    </Table>
  );
}
