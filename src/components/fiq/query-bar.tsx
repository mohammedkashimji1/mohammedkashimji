import { CARGOES, ORIGINS, PORTS, VESSELS } from "@/lib/fiq/data";
import { useFiq } from "@/lib/fiq/store";
import type { CargoId, Horizon, OriginId, PortId, Urgency, VesselClassId } from "@/lib/fiq/types";
import { Field, Panel, selectCls } from "./ui";

export function QueryBar({ compact = false }: { compact?: boolean }) {
  const { query, setQuery } = useFiq();
  return (
    <Panel title="Charter requirement" subtitle="Route, cargo and horizon drive every engine in the platform">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Origin">
          <select
            className={selectCls}
            value={query.origin}
            onChange={(e) => setQuery({ origin: e.target.value as OriginId })}
          >
            {ORIGINS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} — {o.loadPorts}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Destination (East Coast India)">
          <select
            className={selectCls}
            value={query.destination}
            onChange={(e) => setQuery({ destination: e.target.value as PortId })}
          >
            {PORTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — max {p.maxDraft.toFixed(1)} m draft
              </option>
            ))}
          </select>
        </Field>
        <Field label="Cargo">
          <select className={selectCls} value={query.cargo} onChange={(e) => setQuery({ cargo: e.target.value as CargoId })}>
            {CARGOES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={`Quantity — ${query.quantity.toLocaleString()} MT`}>
          <input
            type="range"
            min={10000}
            max={150000}
            step={5000}
            value={query.quantity}
            onChange={(e) => setQuery({ quantity: Number(e.target.value) })}
            className="w-full accent-[var(--fiq-accent)]"
            aria-label="Cargo quantity in metric tonnes"
          />
        </Field>
        {!compact && (
          <>
            <Field label="Vessel class">
              <select
                className={selectCls}
                value={query.vessel}
                onChange={(e) => setQuery({ vessel: e.target.value as VesselClassId | "auto" })}
              >
                <option value="auto">Auto-select (AI recommended)</option>
                {VESSELS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.dwt.toLocaleString()} DWT
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Forecast horizon">
              <select
                className={selectCls}
                value={query.horizon}
                onChange={(e) => setQuery({ horizon: Number(e.target.value) as Horizon })}
              >
                {[7, 14, 30, 60, 90].map((h) => (
                  <option key={h} value={h}>
                    {h} days
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Contract duration">
              <select
                className={selectCls}
                value={query.contractMonths}
                onChange={(e) => setQuery({ contractMonths: Number(e.target.value) })}
              >
                {[1, 2, 3, 6, 9, 12].map((m) => (
                  <option key={m} value={m}>
                    {m} month{m > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cargo urgency" hint="Urgency can override an economically attractive WAIT.">
              <select
                className={selectCls}
                value={query.urgency}
                onChange={(e) => setQuery({ urgency: e.target.value as Urgency })}
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="flexible">Flexible</option>
              </select>
            </Field>
          </>
        )}
      </div>
    </Panel>
  );
}
