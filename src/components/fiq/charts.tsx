import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Factor, Forecast } from "@/lib/fiq/types";

const axis = { stroke: "var(--fiq-muted)", fontSize: 11 };
const tooltipStyle = {
  contentStyle: {
    background: "var(--fiq-panel)",
    border: "1px solid var(--fiq-border)",
    borderRadius: 6,
    fontSize: 12,
    color: "var(--fiq-text)",
  },
  labelStyle: { color: "var(--fiq-muted)", fontSize: 11 },
};

export function ForecastChart({ forecast, height = 320, showScenarios = false }: { forecast: Forecast; height?: number; showScenarios?: boolean }) {
  const data = forecast.series.map((p) => ({
    ...p,
    band: p.hi != null && p.lo != null ? [p.lo, p.hi] : undefined,
  }));
  const todayIdx = forecast.series.findIndex((p) => p.forecast != null);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid stroke="var(--fiq-border)" strokeOpacity={0.4} vertical={false} />
        <XAxis dataKey="label" {...axis} interval={Math.ceil(data.length / 8)} tickLine={false} />
        <YAxis
          {...axis}
          tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
          width={52}
          tickLine={false}
          domain={["auto", "auto"]}
        />
        <Tooltip {...tooltipStyle} formatter={(v) => (typeof v === "number" ? `$${v.toLocaleString()}/day` : v)} />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--fiq-muted)" }} />
        <Area
          type="monotone"
          dataKey="hi"
          stroke="none"
          fill="var(--fiq-accent)"
          fillOpacity={0.14}
          name="Confidence band"
          isAnimationActive={false}
        />
        <Area type="monotone" dataKey="lo" stroke="none" fill="var(--fiq-bg)" fillOpacity={1} legendType="none" isAnimationActive={false} />
        <Line type="monotone" dataKey="rate" stroke="var(--fiq-text)" strokeWidth={1.8} dot={false} name="Historical" />
        <Line
          type="monotone"
          dataKey="forecast"
          stroke="var(--fiq-accent)"
          strokeWidth={2.2}
          strokeDasharray="5 4"
          dot={false}
          name="Forecast"
        />
        {showScenarios && (
          <Line type="monotone" dataKey="bull" stroke="var(--fiq-warn)" strokeWidth={1.2} dot={false} name="Bull case" />
        )}
        {showScenarios && (
          <Line type="monotone" dataKey="bear" stroke="var(--fiq-pos)" strokeWidth={1.2} dot={false} name="Bear case" />
        )}
        {todayIdx > 0 && (
          <ReferenceLine
            x={data[todayIdx].label}
            stroke="var(--fiq-muted)"
            strokeDasharray="3 3"
            label={{ value: "Today", fill: "var(--fiq-muted)", fontSize: 10, position: "insideTopRight" }}
          />
        )}
        <ReferenceLine
          x={forecast.entryWindow.start}
          stroke="var(--fiq-pos)"
          strokeOpacity={0.7}
          label={{ value: "Entry window", fill: "var(--fiq-pos)", fontSize: 10, position: "insideTopLeft" }}
        />
        <ReferenceLine x={forecast.entryWindow.end} stroke="var(--fiq-pos)" strokeOpacity={0.7} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function FactorChart({ factors }: { factors: Factor[] }) {
  const data = factors.map((f) => ({ name: f.label, impact: +(f.impact * 100).toFixed(0), detail: f.detail }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid stroke="var(--fiq-border)" strokeOpacity={0.3} horizontal={false} />
        <XAxis type="number" domain={[-100, 100]} {...axis} tickFormatter={(v: number) => `${v}`} />
        <YAxis type="category" dataKey="name" width={130} {...axis} tickLine={false} />
        <Tooltip
          {...tooltipStyle}
          formatter={(v, _n, p) => [`impact ${v} / 100 — ${(p.payload as { detail: string }).detail}`, "Contribution"]}
        />
        <ReferenceLine x={0} stroke="var(--fiq-muted)" />
        <Bar dataKey="impact" radius={2} name="Rate impact">
          {data.map((d) => (
            <ReferenceLine key={d.name} x={0} stroke="none" />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BacktestChart({ data }: { data: { label: string; actual: number; predicted: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: 4 }}>
        <CartesianGrid stroke="var(--fiq-border)" strokeOpacity={0.4} vertical={false} />
        <XAxis dataKey="label" {...axis} tickLine={false} interval={2} />
        <YAxis {...axis} width={52} tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`} tickLine={false} />
        <Tooltip {...tooltipStyle} formatter={(v) => (typeof v === "number" ? `$${v.toLocaleString()}/day` : v)} />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--fiq-muted)" }} />
        <Line type="monotone" dataKey="actual" stroke="var(--fiq-text)" strokeWidth={1.8} dot={false} name="Actual" />
        <Line
          type="monotone"
          dataKey="predicted"
          stroke="var(--fiq-accent)"
          strokeWidth={1.8}
          strokeDasharray="4 4"
          dot={false}
          name="Predicted"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
