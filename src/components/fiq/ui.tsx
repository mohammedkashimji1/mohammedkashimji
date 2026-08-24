import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { FitStatus, Severity } from "@/lib/fiq/types";

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
  id,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "fiq-fade rounded-md border border-fiq-border bg-fiq-panel/70 backdrop-blur-[2px]",
        className,
      )}
    >
      {(title || right) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-fiq-border px-4 py-3">
          <div>
            {title && <h2 className="text-sm font-semibold tracking-tight text-fiq-text">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-fiq-muted">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Kpi({
  label,
  value,
  sub,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "neutral" | "positive" | "warning" | "critical" | "accent";
  icon?: ReactNode;
}) {
  const toneCls = {
    neutral: "text-fiq-text",
    accent: "text-fiq-accent",
    positive: "text-fiq-pos",
    warning: "text-fiq-warn",
    critical: "text-fiq-crit",
  }[tone];
  return (
    <div className="fiq-fade rounded-md border border-fiq-border bg-fiq-panel/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="fiq-mono text-fiq-muted">{label}</p>
        {icon && <span className="text-fiq-muted">{icon}</span>}
      </div>
      <p className={cn("fiq-num mt-2 text-2xl font-semibold tracking-tight", toneCls)}>{value}</p>
      {sub && <p className="mt-1 text-xs text-fiq-muted">{sub}</p>}
    </div>
  );
}

const sevCls: Record<Severity, string> = {
  low: "border-fiq-pos/40 bg-fiq-pos/10 text-fiq-pos",
  medium: "border-fiq-warn/40 bg-fiq-warn/10 text-fiq-warn",
  high: "border-fiq-crit/40 bg-fiq-crit/10 text-fiq-crit",
  critical: "border-fiq-crit bg-fiq-crit/20 text-fiq-crit",
};

export function RiskBadge({ severity, label }: { severity: Severity; label?: string }) {
  const marks: Record<Severity, string> = { low: "▁", medium: "▃", high: "▅", critical: "▇" };
  return (
    <span
      className={cn(
        "fiq-mono inline-flex items-center gap-1.5 rounded border px-2 py-1 leading-none",
        sevCls[severity],
      )}
    >
      <span aria-hidden>{marks[severity]}</span>
      {label ?? `${severity} risk`}
    </span>
  );
}

export function FitBadge({ status }: { status: FitStatus }) {
  const map: Record<FitStatus, { cls: string; text: string; mark: string }> = {
    pass: { cls: "border-fiq-pos/40 bg-fiq-pos/10 text-fiq-pos", text: "PASS", mark: "✓" },
    warning: { cls: "border-fiq-warn/40 bg-fiq-warn/10 text-fiq-warn", text: "WARNING", mark: "!" },
    fail: { cls: "border-fiq-crit/50 bg-fiq-crit/15 text-fiq-crit", text: "FAIL", mark: "✕" },
  };
  const m = map[status];
  return (
    <span className={cn("fiq-mono inline-flex items-center gap-1.5 rounded border px-2 py-1 leading-none", m.cls)}>
      <span aria-hidden>{m.mark}</span>
      {m.text}
    </span>
  );
}

export function DemoBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <span className="fiq-mono inline-flex items-center gap-1.5 rounded border border-fiq-accent/40 bg-fiq-accent/10 px-2 py-1 leading-none text-fiq-accent">
      <span aria-hidden>◈</span>
      {label}
    </span>
  );
}

export function Meter({
  value,
  label,
  tone = "accent",
  suffix = "",
  max = 100,
}: {
  value: number;
  label?: string;
  tone?: "accent" | "positive" | "warning" | "critical";
  suffix?: string;
  max?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const bar = {
    accent: "bg-fiq-accent",
    positive: "bg-fiq-pos",
    warning: "bg-fiq-warn",
    critical: "bg-fiq-crit",
  }[tone];
  return (
    <div>
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-fiq-muted">{label}</span>
          <span className="fiq-num font-medium">
            {Math.round(value)}
            {suffix}
          </span>
        </div>
      )}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-fiq-panel2"
        role="meter"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? "value"}
      >
        <div className={cn("h-full rounded-full transition-[width] duration-500", bar)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function ScoreRing({ score, size = 116, label = "AI Decision Score" }: { score: number; size?: number; label?: string }) {
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  const tone = score >= 75 ? "var(--fiq-pos)" : score >= 55 ? "var(--fiq-warn)" : "var(--fiq-crit)";
  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} role="img" aria-label={`${label}: ${score} out of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--fiq-panel2)" strokeWidth="8" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 600ms cubic-bezier(0.16,1,0.3,1)" }}
        />
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          className="fiq-num"
          fill="var(--fiq-text)"
          fontSize={size * 0.26}
          fontWeight={600}
        >
          {score}
        </text>
        <text x="50%" y="66%" textAnchor="middle" fill="var(--fiq-muted)" fontSize={size * 0.1}>
          / 100
        </text>
      </svg>
      <div className="min-w-0">
        <p className="fiq-mono text-fiq-muted">{label}</p>
        <p className="mt-1 text-sm text-fiq-muted">
          Weighted: economics 30% · port/vessel fit 25% · confidence 15% · operations 15% · risk 15%
        </p>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="fiq-mono mb-1.5 block text-fiq-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-fiq-muted">{hint}</span>}
    </label>
  );
}

export const selectCls =
  "w-full rounded border border-fiq-border bg-fiq-panel2 px-2.5 py-2 text-sm text-fiq-text outline-none focus-visible:ring-2 focus-visible:ring-fiq-accent";

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="fiq-scroll overflow-x-auto">
      <table className="w-full min-w-[42rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-fiq-border text-left">
            {head.map((h) => (
              <th key={h} className="fiq-mono whitespace-nowrap px-3 py-2 font-normal text-fiq-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Empty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-fiq-border p-8 text-center">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-fiq-muted">{detail}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = "solid",
  className,
  type = "button",
  disabled,
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "solid" | "ghost" | "outline";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
} & Record<string, unknown>) {
  const cls = {
    solid: "bg-fiq-accent text-fiq-bg hover:opacity-90",
    outline: "border border-fiq-border text-fiq-text hover:bg-fiq-panel2",
    ghost: "text-fiq-muted hover:text-fiq-text",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-9 items-center justify-center gap-2 rounded px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fiq-accent disabled:opacity-50",
        cls,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
