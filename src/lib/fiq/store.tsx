import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { recommend } from "./engine";
import type { Decision, DemoScenarioId, Query, Recommendation, Role, ScenarioOverrides } from "./types";

const DEFAULT_QUERY: Query = {
  origin: "australia",
  destination: "paradip",
  cargo: "coal",
  quantity: 70000,
  vessel: "auto",
  horizon: 30,
  contractMonths: 1,
  urgency: "normal",
};

export const DEFAULT_OVERRIDES: ScenarioOverrides = {
  ratePct: 0,
  congestion: "medium",
  quantity: DEFAULT_QUERY.quantity,
  fuelPct: 0,
  availability: "normal",
  contractMonths: 1,
};

interface Ctx {
  query: Query;
  setQuery: (patch: Partial<Query>) => void;
  resetQuery: () => void;
  scenario: DemoScenarioId;
  setScenario: (s: DemoScenarioId) => void;
  role: Role;
  setRole: (r: Role) => void;
  overrides: ScenarioOverrides;
  setOverrides: (patch: Partial<ScenarioOverrides>) => void;
  resetOverrides: () => void;
  recommendation: Recommendation;
  decisions: Decision[];
  saveDecision: (rec: Recommendation) => Decision;
  removeDecision: (id: string) => void;
}

const FiqContext = createContext<Ctx | null>(null);
const STORE_KEY = "freightiq.decisions.v1";

export function FiqProvider({ children }: { children: ReactNode }) {
  const [query, setQueryState] = useState<Query>(DEFAULT_QUERY);
  const [scenario, setScenario] = useState<DemoScenarioId>("falling");
  const [role, setRole] = useState<Role>("operations");
  const [overrides, setOverridesState] = useState<ScenarioOverrides>(DEFAULT_OVERRIDES);
  const [decisions, setDecisions] = useState<Decision[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) setDecisions(JSON.parse(raw) as Decision[]);
    } catch {
      /* ignore */
    }
  }, []);

  const persist = (next: Decision[]) => {
    setDecisions(next);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const recommendation = useMemo(() => recommend(query, scenario), [query, scenario]);

  const value: Ctx = {
    query,
    setQuery: (patch) =>
      setQueryState((q) => {
        const next = { ...q, ...patch };
        setOverridesState((o) => ({ ...o, quantity: next.quantity, contractMonths: next.contractMonths }));
        return next;
      }),
    resetQuery: () => setQueryState(DEFAULT_QUERY),
    scenario,
    setScenario,
    role,
    setRole,
    overrides,
    setOverrides: (patch) => setOverridesState((o) => ({ ...o, ...patch })),
    resetOverrides: () =>
      setOverridesState({ ...DEFAULT_OVERRIDES, quantity: query.quantity, contractMonths: query.contractMonths }),
    recommendation,
    decisions,
    saveDecision: (rec) => {
      const d: Decision = {
        id: `dec-${Date.now()}`,
        createdAt: new Date().toISOString(),
        query,
        action: rec.action,
        actionLabel: rec.label,
        vessel: rec.vessel.vessel.id,
        expectedRate: rec.forecast.horizonRate,
        expectedCost: rec.cost.total,
        savingsPct: rec.savingsPct,
        risk: rec.risk.severity,
        confidence: rec.forecast.confidence,
        score: rec.score.overall,
        reasons: rec.reasons,
        entryWindow: rec.forecast.entryWindow,
        scenario,
        outcome: "open",
      };
      persist([d, ...decisions]);
      return d;
    },
    removeDecision: (id) => persist(decisions.filter((d) => d.id !== id)),
  };

  return <FiqContext.Provider value={value}>{children}</FiqContext.Provider>;
}

export function useFiq() {
  const ctx = useContext(FiqContext);
  if (!ctx) throw new Error("useFiq must be used inside <FiqProvider>");
  return ctx;
}

export { DEFAULT_QUERY };
