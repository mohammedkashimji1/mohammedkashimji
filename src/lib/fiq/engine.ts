// ---------------------------------------------------------------------------
// FreightIQ service layer (DEMO / prototype implementation).
//
//   Frontend → Service Layer → Forecasting Engine
//                            → Optimization Engine
//                            → Risk Engine
//                            → Data Sources (seeded demo dataset)
//
// Every function below is deterministic for a given input, so a live demo is
// always reproducible. Replace the bodies with real API / ML calls later —
// the exported signatures are the integration contract.
// ---------------------------------------------------------------------------
import {
  CARGOES,
  DEMO_SCENARIOS,
  ORIGINS,
  PORTS,
  VESSELS,
  cargoById,
  originById,
  portById,
  vesselById,
} from "./data";
import type {
  ActionId,
  Alert,
  AvailabilityForecast,
  CongestionForecast,
  ContractOption,
  CostBreakdown,
  DecisionScore,
  DemoScenarioId,
  Factor,
  Forecast,
  IdlePlan,
  Port,
  PortFit,
  Query,
  RatePoint,
  Recommendation,
  RiskProfile,
  ScenarioOverrides,
  Severity,
  StrategyOption,
  Trend,
  VesselClass,
  VesselEvaluation,
} from "./types";

/* ----------------------------- deterministic RNG ------------------------- */

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const fmtUsd = (v: number) =>
  v >= 1_000_000
    ? `$${(v / 1_000_000).toFixed(2)}M`
    : v >= 1000
      ? `$${Math.round(v / 1000)}K`
      : `$${Math.round(v)}`;
export const fmtRate = (v: number) => `$${Math.round(v).toLocaleString("en-US")}/day`;
export const fmtPct = (v: number, d = 1) => `${v > 0 ? "+" : ""}${v.toFixed(d)}%`;

// Fixed "today" so the demo is reproducible across sessions.
export const DEMO_TODAY = new Date("2026-08-24T00:00:00Z");

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}
const iso = (d: Date) => d.toISOString().slice(0, 10);
const label = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });

export const scenarioById = (id: DemoScenarioId) => DEMO_SCENARIOS.find((s) => s.id === id)!;

/* ------------------------------- 1. FORECAST ------------------------------ */

export function routeKey(q: Pick<Query, "origin" | "destination">) {
  return `${originById(q.origin).name} → ${portById(q.destination).name}`;
}

export function baseRateFor(q: Query, vessel?: VesselClass) {
  const v = vessel ?? (q.vessel === "auto" ? vesselById("panamax") : vesselById(q.vessel));
  const o = originById(q.origin);
  const p = portById(q.destination);
  const r = rng(`rate-${q.origin}-${q.destination}-${v.id}`);
  const distanceFactor = 1 + (o.distanceNm - 4500) / 42000;
  const portFactor = 1 + (p.congestion - 0.45) * 0.22;
  const cargoFactor = q.cargo === "iron-ore" ? 1.04 : q.cargo === "grain" ? 0.97 : 1;
  return Math.round(v.baseDayRate * distanceFactor * portFactor * cargoFactor * (0.96 + r() * 0.08));
}

export function forecastFreight(q: Query, scenarioId: DemoScenarioId, ratePct = 0): Forecast {
  const s = scenarioById(scenarioId);
  const vessel = q.vessel === "auto" ? vesselById("panamax") : vesselById(q.vessel);
  const base = baseRateFor(q, vessel) * (1 + ratePct / 100);
  const r = rng(`fc-${q.origin}-${q.destination}-${vessel.id}-${scenarioId}-${q.horizon}`);
  const history = 90;
  const series: RatePoint[] = [];

  let level = base * (1 - s.drift * 0.55);
  const seasonalAmp = 0.045;
  for (let i = history; i >= 1; i--) {
    const d = addDays(DEMO_TODAY, -i);
    const seasonal = Math.sin((d.getUTCMonth() + d.getUTCDate() / 30) * 0.8) * seasonalAmp;
    const noise = (r() - 0.5) * 0.016 * s.vol;
    level = level * (1 + noise + s.drift / 260);
    series.push({
      date: iso(d),
      label: label(d),
      rate: Math.round(level * (1 + seasonal * 0.4)),
      forecast: null,
    });
  }

  const current = Math.round(base);
  series.push({ date: iso(DEMO_TODAY), label: label(DEMO_TODAY), rate: current, forecast: current, lo: current, hi: current, bull: current, bear: current });

  const h = q.horizon;
  let f = current;
  for (let i = 1; i <= h; i++) {
    const d = addDays(DEMO_TODAY, i);
    const drift = s.drift / 30;
    const wobble = (r() - 0.5) * 0.006 * s.vol;
    f = f * (1 + drift + wobble);
    const spread = 0.012 * Math.sqrt(i) * s.vol;
    series.push({
      date: iso(d),
      label: label(d),
      rate: null,
      forecast: Math.round(f),
      lo: Math.round(f * (1 - spread)),
      hi: Math.round(f * (1 + spread)),
      bull: Math.round(f * (1 + spread * 1.9)),
      bear: Math.round(f * (1 - spread * 1.9)),
    });
  }

  const last = series[series.length - 1];
  const horizonRate = last.forecast!;
  const changePct = ((horizonRate - current) / current) * 100;
  const volatility = clamp(Math.round(s.vol * 34 + Math.abs(changePct) * 0.8), 8, 98);
  const confidence = clamp(Math.round(s.confidence - Math.max(0, (h - 30) * 0.12) - volatility * 0.08), 35, 95);

  const trend: Trend =
    volatility > 68 ? "volatile" : changePct < -2 ? "falling" : changePct > 2 ? "rising" : "stable";
  const regime =
    trend === "volatile"
      ? "Volatile / uncertain"
      : trend === "falling"
        ? "Falling market"
        : trend === "rising"
          ? "Rising market"
          : "Stable market";

  // best entry window = trough of forecast (for falling) else next 5 days
  let bestIdx = 1;
  let bestVal = Infinity;
  const fc = series.filter((p) => p.rate === null);
  fc.forEach((p, i) => {
    if ((p.forecast ?? Infinity) < bestVal) {
      bestVal = p.forecast!;
      bestIdx = i;
    }
  });
  const start = fc[Math.max(0, bestIdx - 2)] ?? fc[0];
  const end = fc[Math.min(fc.length - 1, bestIdx + 2)] ?? fc[fc.length - 1];

  const port = portById(q.destination);
  const factors: Factor[] = [
    {
      label: "Route demand",
      impact: clamp(s.drift * 6, -1, 1),
      detail: `${routeKey(q)} cargo enquiry is ${s.drift < 0 ? "thinning" : "firming"} on the demo dataset.`,
    },
    {
      label: "Tonnage availability",
      impact: clamp((s.availability - 1) * -2.2, -1, 1),
      detail: `${vessel.name} tonnage list is ${s.availability > 1 ? "long" : "tight"} for the next 2 weeks.`,
    },
    {
      label: "Seasonality",
      impact: clamp(Math.sin(DEMO_TODAY.getUTCMonth() * 0.8) * -0.4, -1, 1),
      detail: `${cargoById(q.cargo).name} peak: ${cargoById(q.cargo).seasonalPeak}.`,
    },
    {
      label: "Port congestion",
      impact: clamp((port.congestion * s.congestion - 0.45) * 1.6, -1, 1),
      detail: `${port.name} queue ≈ ${(port.avgWaitDays * s.congestion).toFixed(1)} days.`,
    },
    {
      label: "Commodity prices",
      impact: clamp((r() - 0.55) * 1.2, -1, 1),
      detail: `${cargoById(q.cargo).name} index movement feeding trade volumes.`,
    },
    {
      label: "Bunker / operating cost",
      impact: clamp((r() - 0.5) * 0.9, -1, 1),
      detail: "VLSFO cost pass-through into time-charter equivalent.",
    },
  ].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const narrative =
    trend === "falling"
      ? `Rates are forecast to decline ${Math.abs(changePct).toFixed(1)}% over ${h} days, driven by weakening route demand, longer tonnage lists and seasonal softness.`
      : trend === "rising"
        ? `Rates are forecast to firm ${changePct.toFixed(1)}% over ${h} days as tonnage tightens and cargo enquiry outpaces available ships.`
        : trend === "volatile"
          ? `Direction is unclear: the ${h}-day path swings within a wide band and model confidence is only ${confidence}%. Treat point estimates with caution.`
          : `Rates are forecast to stay broadly flat (${changePct.toFixed(1)}%) over ${h} days — a supportive backdrop for locking longer cover.`;

  return {
    series,
    currentRate: current,
    horizonRate,
    lo: last.lo!,
    hi: last.hi!,
    changePct,
    trend,
    regime,
    volatility,
    confidence,
    factors,
    bull: last.bull!,
    bear: last.bear!,
    entryWindow: { start: start.label, end: end.label },
    narrative,
  };
}

/* --------------------------- 2. PORT FIT VALIDATION ----------------------- */

export function validatePortFit(
  vessel: VesselClass,
  port: Port,
  quantity: number,
  scenarioId: DemoScenarioId,
  congestionMul = 1,
): PortFit {
  const s = scenarioById(scenarioId);
  const reasons: string[] = [];
  let status: PortFit["status"] = "pass";

  if (vessel.draft > port.maxDraft) {
    status = "fail";
    reasons.push(
      `Draft ${vessel.draft.toFixed(1)} m exceeds ${port.name} limit of ${port.maxDraft.toFixed(1)} m.`,
    );
  } else if (port.maxDraft - vessel.draft < 0.6) {
    status = "warning";
    reasons.push(
      `Only ${(port.maxDraft - vessel.draft).toFixed(1)} m under-keel margin — tidal window / part-loading required.`,
    );
  }

  if (vessel.loa > port.maxLoa) {
    status = "fail";
    reasons.push(`LOA ${vessel.loa} m exceeds max ${port.maxLoa} m.`);
  } else if (port.maxLoa - vessel.loa < 15 && status !== "fail") {
    status = "warning";
    reasons.push(`LOA within ${port.maxLoa - vessel.loa} m of berth limit — daylight berthing only.`);
  }

  if (vessel.beam > port.maxBeam) {
    status = "fail";
    reasons.push(`Beam ${vessel.beam} m exceeds max ${port.maxBeam} m.`);
  }

  if (quantity > vessel.maxCargo) {
    if (status !== "fail") status = "warning";
    reasons.push(
      `Parcel of ${quantity.toLocaleString()} MT exceeds single-vessel capacity (${vessel.maxCargo.toLocaleString()} MT) — multiple stems needed.`,
    );
  }
  if (quantity < vessel.minCargo * 0.75) {
    if (status !== "fail") status = "warning";
    reasons.push(`Parcel is small for ${vessel.name}; deadfreight exposure on unused capacity.`);
  }

  const congestion = clamp(port.congestion * s.congestion * congestionMul, 0.05, 0.98);
  const waitDays = +(port.avgWaitDays * s.congestion * congestionMul).toFixed(1);
  const parcel = Math.min(quantity, vessel.maxCargo);
  const turnaroundDays = +(parcel / port.handlingRateTpd + 0.8 + waitDays).toFixed(1);

  if (congestion > 0.7 && status === "pass") {
    status = "warning";
    reasons.push(`High berth congestion (${Math.round(congestion * 100)}%) — expect ${waitDays} days waiting.`);
  }

  if (!reasons.length) {
    reasons.push(
      `Draft, LOA, beam and parcel size all within ${port.name} operating envelope (${(port.maxDraft - vessel.draft).toFixed(1)} m draft margin).`,
    );
  }

  return { port, vessel, status, reasons, turnaroundDays, waitDays };
}

export function portFitMatrix(quantity: number, scenarioId: DemoScenarioId) {
  return PORTS.map((p) => ({
    port: p,
    fits: VESSELS.map((v) => validatePortFit(v, p, quantity, scenarioId)),
  }));
}

/* ------------------------------- 3. COST ENGINE --------------------------- */

export function calculateCost(
  q: Query,
  vessel: VesselClass,
  fit: PortFit,
  dayRate: number,
  opts: { fuelPct?: number; riskScore?: number; idleDays?: number } = {},
): CostBreakdown {
  const origin = originById(q.origin);
  const parcel = Math.min(q.quantity, vessel.maxCargo);
  const stems = Math.max(1, Math.ceil(q.quantity / vessel.maxCargo));
  const sailingDays = origin.distanceNm / (vessel.speedKn * 24) + 1.5;
  const loadDays = parcel / 30000 + 1;
  const voyageDays = +(sailingDays + loadDays + fit.turnaroundDays).toFixed(1);

  const fuelPrice = 585 * (1 + (opts.fuelPct ?? 0) / 100);
  const bunkers = vessel.fuelTpd * sailingDays * fuelPrice;
  const freight = (dayRate * (sailingDays + loadDays) + bunkers) * stems;
  const portCost = (origin.portCostPerCall + fit.port.portCostPerCall) * stems;
  const waiting = dayRate * fit.waitDays * stems;
  const idleDays = opts.idleDays ?? 0;
  const idle = dayRate * idleDays;
  const repositioning = dayRate * (vessel.id === "capesize" ? 1.6 : 1.1) * (fit.status === "warning" ? 1.3 : 1);
  const handling = q.quantity * (fit.port.handlingRateTpd > 25000 ? 2.1 : 3.2);
  const riskPremium = (freight + portCost) * ((opts.riskScore ?? 40) / 100) * 0.035;
  const delayImpact =
    q.urgency === "critical"
      ? waiting * 1.5
      : q.urgency === "high"
        ? waiting * 0.8
        : q.urgency === "normal"
          ? waiting * 0.3
          : 0;

  const total = freight + portCost + waiting + idle + repositioning + handling + riskPremium + delayImpact;
  return {
    freight,
    portCost,
    waiting,
    idle,
    repositioning,
    handling,
    riskPremium,
    delayImpact,
    total,
    perMt: total / q.quantity,
    voyageDays,
  };
}

/* ------------------------------ 4. RISK ENGINE ---------------------------- */

const sev = (score: number): Severity =>
  score >= 75 ? "critical" : score >= 55 ? "high" : score >= 32 ? "medium" : "low";

export function calculateRisk(
  q: Query,
  forecast: Forecast,
  fit: PortFit,
  availability: AvailabilityForecast,
): RiskProfile {
  const port = fit.port;
  const items = [
    {
      key: "volatility",
      label: "Freight volatility",
      score: forecast.volatility,
      detail: `${forecast.regime}; ${forecast.horizon ?? q.horizon}-day band ${fmtUsd(forecast.lo)}–${fmtUsd(forecast.hi)} per day.`,
    },
    {
      key: "congestion",
      label: "Port congestion",
      score: clamp(Math.round(port.congestion * 100 + fit.waitDays * 5), 5, 99),
      detail: `${port.name}: ${fit.waitDays} days expected waiting, ${port.berths} berths.`,
    },
    {
      key: "availability",
      label: "Vessel availability",
      score: clamp(100 - availability.d14, 5, 99),
      detail: `${availability.vessel} availability ${availability.current}, 14-day index ${availability.d14}.`,
    },
    {
      key: "weather",
      label: "Weather / disruption",
      score: clamp(Math.round(30 + (port.id === "sagar" || port.id === "haldia" ? 28 : 0)), 5, 99),
      detail: "Monsoon swell & tidal restriction exposure on the discharge leg.",
    },
    {
      key: "confidence",
      label: "Forecast uncertainty",
      score: clamp(100 - forecast.confidence, 5, 99),
      detail: `Model confidence ${forecast.confidence}%.`,
    },
    {
      key: "operational",
      label: "Port/vessel compatibility",
      score: fit.status === "fail" ? 95 : fit.status === "warning" ? 58 : 18,
      detail: fit.reasons[0],
    },
  ].map((i) => ({ ...i, severity: sev(i.score) })) as RiskProfile["items"];

  const overall = Math.round(items.reduce((a, b) => a + b.score, 0) / items.length);
  return { overall, severity: sev(overall), items };
}

/* -------------------- 5. VESSEL AVAILABILITY FORECAST --------------------- */

export function availabilityForecast(
  vessel: VesselClass,
  scenarioId: DemoScenarioId,
  override?: "low" | "normal" | "high",
): AvailabilityForecast {
  const s = scenarioById(scenarioId);
  const r = rng(`avail-${vessel.id}-${scenarioId}-${override ?? ""}`);
  const mul = override === "low" ? 0.6 : override === "high" ? 1.35 : 1;
  const base = clamp(58 * s.availability * mul + r() * 12, 8, 96);
  const slope = (s.availability - 1) * 22 + (r() - 0.5) * 6;
  const d7 = Math.round(clamp(base + slope * 0.4, 5, 98));
  const d14 = Math.round(clamp(base + slope * 0.8, 5, 98));
  const d30 = Math.round(clamp(base + slope * 1.4, 5, 98));
  const current = base < 38 ? "low" : base > 68 ? "high" : "normal";
  const trend: Trend = slope < -4 ? "falling" : slope > 4 ? "rising" : "stable";
  return {
    vessel: vessel.id,
    current,
    d7,
    d14,
    d30,
    trend,
    premiumPct: +(((60 - d14) / 60) * 11).toFixed(1),
  };
}

/* --------------------- 6. CONGESTION FORECAST (per port) ------------------ */

export function congestionForecast(port: Port, scenarioId: DemoScenarioId, mul = 1): CongestionForecast {
  const s = scenarioById(scenarioId);
  const r = rng(`cong-${port.id}-${scenarioId}`);
  const steps = [
    { label: "Today", k: 0 },
    { label: "+3d", k: 0.25 },
    { label: "+7d", k: 0.5 },
    { label: "+14d", k: 0.8 },
    { label: "+30d", k: 1 },
  ];
  return {
    port: port.id,
    points: steps.map((st) => {
      const c = clamp(port.congestion * s.congestion * mul * (1 + st.k * (s.congestion - 1) * 0.9 + (r() - 0.5) * 0.06), 0.05, 0.99);
      const waitDays = +(port.avgWaitDays * (c / port.congestion)).toFixed(1);
      return {
        label: st.label,
        congestion: +(c * 100).toFixed(0),
        waitDays,
        confidence: Math.round(clamp(92 - st.k * 26 - (r() * 6), 45, 95)),
        costImpact: Math.round(waitDays * 18000),
      };
    }),
  };
}

/* ------------------------ 7. VESSEL RECOMMENDATION ------------------------ */

export function evaluateVessels(
  q: Query,
  scenarioId: DemoScenarioId,
  opts: { ratePct?: number; fuelPct?: number; congestionMul?: number; availability?: "low" | "normal" | "high" } = {},
): VesselEvaluation[] {
  const port = portById(q.destination);
  const evals = VESSELS.map((vessel) => {
    const fit = validatePortFit(vessel, port, q.quantity, scenarioId, opts.congestionMul ?? 1);
    const avail = availabilityForecast(vessel, scenarioId, opts.availability);
    const dayRate =
      baseRateFor(q, vessel) * (1 + (opts.ratePct ?? 0) / 100) * (1 + avail.premiumPct / 100);
    const idleDays = +clamp((100 - avail.d14) / 22 + (fit.waitDays - 1.5) * 0.4, 0, 9).toFixed(1);
    const riskish = fit.status === "fail" ? 90 : fit.status === "warning" ? 55 : 30;
    const cost = calculateCost(q, vessel, fit, dayRate, {
      fuelPct: opts.fuelPct,
      riskScore: riskish,
      idleDays,
    });

    const parcel = Math.min(q.quantity, vessel.maxCargo);
    const utilisation = parcel / vessel.maxCargo;
    const stems = Math.ceil(q.quantity / vessel.maxCargo);

    const portFitScore = fit.status === "fail" ? 0 : fit.status === "warning" ? 62 : 94;
    const cargoFit = clamp(Math.round(utilisation * 100 - (stems - 1) * 18), 0, 100);
    const turnaround = clamp(Math.round(100 - fit.turnaroundDays * 7), 5, 100);
    const idleRisk = clamp(Math.round(100 - idleDays * 11), 5, 100);
    const notes: string[] = [];
    if (stems > 1) notes.push(`${stems} stems required for ${q.quantity.toLocaleString()} MT.`);
    if (avail.current === "low") notes.push(`Tight tonnage list — +${avail.premiumPct}% charter premium priced in.`);
    if (fit.status === "warning") notes.push("Operationally possible but constrained — see port fit.");

    return {
      vessel,
      fit,
      cost,
      availability: avail,
      feasible: fit.status !== "fail",
      notes,
      scores: { portFit: portFitScore, economics: 0, cargoFit, turnaround, idleRisk, overall: 0 },
    } as VesselEvaluation;
  });

  const feasibleCosts = evals.filter((e) => e.feasible).map((e) => e.cost.perMt);
  const best = Math.min(...(feasibleCosts.length ? feasibleCosts : [1]));
  const worst = Math.max(...(feasibleCosts.length ? feasibleCosts : [1]));

  evals.forEach((e) => {
    const econ = e.feasible
      ? worst === best
        ? 90
        : clamp(Math.round(100 - ((e.cost.perMt - best) / (worst - best)) * 55), 20, 100)
      : 0;
    e.scores.economics = econ;
    e.scores.overall = e.feasible
      ? Math.round(
          e.scores.portFit * 0.3 +
            econ * 0.25 +
            e.scores.cargoFit * 0.2 +
            e.scores.turnaround * 0.15 +
            e.scores.idleRisk * 0.1,
        )
      : 0;
  });

  return evals.sort((a, b) => b.scores.overall - a.scores.overall);
}

export function recommendVessel(q: Query, scenarioId: DemoScenarioId, opts = {}): VesselEvaluation {
  const list = evaluateVessels(q, scenarioId, opts);
  if (q.vessel !== "auto") {
    const pinned = list.find((e) => e.vessel.id === q.vessel);
    if (pinned) return pinned;
  }
  return list[0];
}

/* --------------------------- 8. IDLE-TIME ENGINE -------------------------- */

export function optimizeIdleTime(evaluation: VesselEvaluation, dayRate: number): IdlePlan {
  const idleDays = +clamp((100 - evaluation.availability.d14) / 22 + (evaluation.fit.waitDays - 1.5) * 0.4, 0, 9).toFixed(1);
  const idleCost = Math.round(idleDays * dayRate * 1.05);
  const options = [
    {
      label: "Reposition toward Indonesia–India round voyage",
      benefit: "Shorter ballast leg, faster re-employment",
      saving: Math.round(idleCost * 0.46),
    },
    {
      label: "Shift discharge to Gangavaram (deeper, lower queue)",
      benefit: "Cuts expected waiting by ~1.2 days",
      saving: Math.round(idleCost * 0.31),
    },
    {
      label: "Delay sailing by 3 days to match berth window",
      benefit: "Avoids anchorage demurrage exposure",
      saving: Math.round(idleCost * 0.22),
    },
    {
      label: "Substitute one Panamax stem with Supramax",
      benefit: "Improves berth availability and utilisation",
      saving: Math.round(idleCost * 0.18),
    },
  ].sort((a, b) => b.saving - a.saving);

  return {
    idleDays,
    idleCost,
    action: options[0].label,
    avoidedCost: options[0].saving,
    options,
  };
}

/* --------------------------- 9. CONTRACT STRATEGY ------------------------- */

export function recommendContract(q: Query, forecast: Forecast, baseCost: number): ContractOption[] {
  const vol = forecast.volatility;
  const conf = forecast.confidence;
  const falling = forecast.changePct < -1.5;
  const rising = forecast.changePct > 1.5;

  const opts: ContractOption[] = [
    {
      id: "spot",
      name: "Spot Charter",
      rateExposure: "Full market exposure",
      flexibility: "Very high",
      expectedCost: baseCost * (falling ? 0.985 : rising ? 1.045 : 1.0),
      marketRisk: vol > 60 ? "high" : "medium",
      volumeCommitment: "Single voyage",
      operationalRisk: "medium",
      savingsPct: falling ? 1.5 : rising ? -4.5 : 0,
      recommended: false,
      reasoning: "Best when rates are falling and cargo timing is flexible, but leaves the programme fully exposed.",
    },
    {
      id: "short",
      name: "Short-Term Contract (1–2 months)",
      rateExposure: "Partly fixed",
      flexibility: "High",
      expectedCost: baseCost * (falling ? 1.005 : 0.985),
      marketRisk: "medium",
      volumeCommitment: "2–3 voyages",
      operationalRisk: "low",
      savingsPct: falling ? -0.5 : 1.5,
      recommended: false,
      reasoning: "Balances cover and flexibility while the forecast horizon is still reliable.",
    },
    {
      id: "medium",
      name: "Medium-Term Contract (3–6 months)",
      rateExposure: "Mostly fixed",
      flexibility: "Medium",
      expectedCost: baseCost * (rising ? 0.955 : 1.015),
      marketRisk: "low",
      volumeCommitment: "4–8 voyages",
      operationalRisk: "low",
      savingsPct: rising ? 4.5 : -1.5,
      recommended: false,
      reasoning: "Protects against a rising market; costs optionality if rates keep falling.",
    },
    {
      id: "multi",
      name: "Multi-Voyage COA",
      rateExposure: "Fixed with index collar",
      flexibility: "Medium-high",
      expectedCost: baseCost * (vol > 55 ? 0.948 : 0.975),
      marketRisk: "low",
      volumeCommitment: `${Math.max(3, q.contractMonths)} months of stems`,
      operationalRisk: "low",
      savingsPct: vol > 55 ? 5.2 : 2.5,
      recommended: false,
      reasoning:
        "Converts reactive spot buying into a planned programme; strongest when volatility is high but cargo demand is stable.",
    },
  ];

  let pick: ContractOption["id"];
  if (conf < 60) pick = "short";
  else if (vol > 55 || q.contractMonths >= 4) pick = "multi";
  else if (rising) pick = "medium";
  else if (falling && q.urgency === "flexible") pick = "spot";
  else pick = "short";
  opts.find((o) => o.id === pick)!.recommended = true;
  return opts;
}

/* ---------------------- 10. CHARTER TIMING / STRATEGY --------------------- */

export function recommendCharterTiming(
  q: Query,
  forecast: Forecast,
  evaluation: VesselEvaluation,
  risk: RiskProfile,
): StrategyOption[] {
  const now = forecast.currentRate;
  const later = forecast.horizonRate;
  const savings = ((now - later) / now) * 100;
  const conf = forecast.confidence;
  const base = evaluation.cost.total;

  return [
    {
      id: "charter-now",
      title: "Charter Now",
      expectedRate: now,
      expectedCost: base,
      savingsPct: 0,
      risk: risk.overall > 60 ? "medium" : "low",
      confidence: Math.min(97, conf + 8),
      feasibility: evaluation.fit.status === "pass" ? "Fully feasible" : "Constrained",
      contractMonths: 1,
      reasoning:
        "Removes market and availability risk immediately. Preferred when cargo urgency is high or tonnage is tightening.",
    },
    {
      id: "wait",
      title: "Wait for Market Entry",
      expectedRate: later,
      expectedCost: base * (1 - (savings / 100) * 0.72),
      savingsPct: savings * 0.72,
      risk: risk.overall > 55 ? "high" : savings > 3 ? "medium" : "medium",
      confidence: conf,
      feasibility:
        q.urgency === "critical" ? "Not advisable — laycan risk" : q.urgency === "high" ? "Tight" : "Feasible",
      contractMonths: 1,
      reasoning: `Forecast points to ${fmtRate(later)} within the entry window ${forecast.entryWindow.start}–${forecast.entryWindow.end}. Exposure is capped by cargo laycan.`,
    },
    {
      id: "partial-charter",
      title: "Partial / Staged Charter",
      expectedRate: (now + later) / 2,
      expectedCost: base * (1 - (savings / 100) * 0.38),
      savingsPct: savings * 0.38,
      risk: "low",
      confidence: Math.min(95, conf + 5),
      feasibility: "Feasible",
      contractMonths: Math.max(2, q.contractMonths),
      reasoning:
        "Secures part of the programme now and averages the remainder into the forecast window — the conservative choice when confidence is moderate.",
    },
  ];
}

/* ---------------------- 11. SMART CHARTER STRATEGY ENGINE ----------------- */

const ACTION_LABELS: Record<ActionId, string> = {
  "charter-now": "CHARTER NOW",
  wait: "WAIT",
  "partial-charter": "PARTIAL CHARTER",
  "lock-in-rate": "LOCK-IN RATE",
  negotiate: "NEGOTIATE",
  "avoid-route": "AVOID ROUTE",
  "switch-vessel": "SWITCH VESSEL",
  "switch-port": "SWITCH PORT",
  "multi-voyage": "MULTI-VOYAGE CONTRACT",
};

export function decisionScore(
  forecast: Forecast,
  evaluation: VesselEvaluation,
  risk: RiskProfile,
  savingsPct: number,
): DecisionScore {
  const economic = clamp(Math.round(55 + savingsPct * 4.2), 10, 99);
  const portFit = evaluation.scores.portFit;
  const confidence = forecast.confidence;
  const operational = Math.round((evaluation.scores.turnaround + evaluation.scores.idleRisk) / 2);
  const riskScore = clamp(100 - risk.overall, 5, 99);
  const overall = Math.round(
    economic * 0.3 + portFit * 0.25 + confidence * 0.15 + operational * 0.15 + riskScore * 0.15,
  );
  return { overall, economic, portFit, confidence, operational, risk: riskScore };
}

export function recommend(
  q: Query,
  scenarioId: DemoScenarioId,
  overrides?: Partial<ScenarioOverrides>,
): Recommendation {
  const ratePct = overrides?.ratePct ?? 0;
  const fuelPct = overrides?.fuelPct ?? 0;
  const congestionMul =
    overrides?.congestion === "high" ? 1.5 : overrides?.congestion === "low" ? 0.65 : 1;
  const query: Query = { ...q, quantity: overrides?.quantity ?? q.quantity, contractMonths: overrides?.contractMonths ?? q.contractMonths };

  const forecast = forecastFreight(query, scenarioId, ratePct);
  const evals = evaluateVessels(query, scenarioId, {
    ratePct,
    fuelPct,
    congestionMul,
    availability: overrides?.availability,
  });
  const chosen =
    query.vessel !== "auto" ? (evals.find((e) => e.vessel.id === query.vessel) ?? evals[0]) : evals[0];
  const alternatives = evals.filter((e) => e !== chosen);
  const risk = calculateRisk(query, forecast, chosen.fit, chosen.availability);
  const strategies = recommendCharterTiming(query, forecast, chosen, risk);
  const idle = optimizeIdleTime(chosen, forecast.currentRate);

  const waitSavings = strategies[1].savingsPct;
  const congestionRising = congestionMul > 1.2 || chosen.fit.waitDays > 3;
  const tightTonnage = chosen.availability.current === "low" || chosen.availability.trend === "falling";
  const lowConfidence = forecast.confidence < 62;

  const reasons: string[] = [];
  const cautions: string[] = [];
  let action: ActionId = "wait";

  if (!chosen.feasible) {
    const feasible = evals.find((e) => e.feasible);
    action = feasible ? "switch-vessel" : "switch-port";
    reasons.push(
      `${chosen.vessel.name} violates a hard constraint at ${chosen.fit.port.name}: ${chosen.fit.reasons[0]}`,
    );
    if (feasible) reasons.push(`${feasible.vessel.name} clears all port constraints and scores ${feasible.scores.overall}/100.`);
    else reasons.push("No vessel class clears this port for the requested parcel — evaluate an alternative discharge port.");
  } else if (risk.overall >= 78) {
    action = "avoid-route";
    reasons.push(`Composite route risk is ${risk.overall}/100 — above the tolerance threshold.`);
    reasons.push(`Dominant driver: ${risk.items.slice().sort((a, b) => b.score - a.score)[0].label}.`);
  } else if (query.urgency === "critical") {
    action = "charter-now";
    reasons.push("Cargo urgency is CRITICAL — delivery obligation outweighs a potential rate saving.");
    if (waitSavings > 2)
      cautions.push(`Waiting could have saved ~${waitSavings.toFixed(1)}%, but laycan risk is unacceptable.`);
  } else if (forecast.trend === "rising" && tightTonnage) {
    action = "lock-in-rate";
    reasons.push(`Forecast rises ${forecast.changePct.toFixed(1)}% over ${query.horizon} days.`);
    reasons.push(`${chosen.vessel.name} availability is ${chosen.availability.current} and falling (+${chosen.availability.premiumPct}% premium priced in).`);
  } else if (congestionRising && waitSavings > 0) {
    action = "charter-now";
    reasons.push(
      `Expected ${chosen.fit.port.name} waiting of ${chosen.fit.waitDays} days adds ${fmtUsd(chosen.cost.waiting)} — it outweighs the ${waitSavings.toFixed(1)}% rate saving from waiting.`,
    );
    reasons.push("Earlier entry secures a berth window before the queue lengthens.");
  } else if (lowConfidence) {
    action = "partial-charter";
    reasons.push(`Forecast confidence is only ${forecast.confidence}% — a single directional bet is not justified.`);
    reasons.push("Staging the programme caps downside while retaining upside if rates soften.");
  } else if (forecast.volatility > 55 && query.contractMonths >= 3) {
    action = "multi-voyage";
    reasons.push(`Volatility score ${forecast.volatility}/100 with a ${query.contractMonths}-month cargo programme.`);
    reasons.push("A multi-voyage COA converts reactive spot buying into planned, budgeted cover.");
  } else if (waitSavings >= 2.5 && query.urgency !== "high") {
    action = "wait";
    reasons.push(`Forecast freight ↓ ${Math.abs(forecast.changePct).toFixed(1)}% over ${query.horizon} days.`);
    reasons.push(`${chosen.vessel.name} availability index ${chosen.availability.d14}/100 in 14 days — no scarcity premium expected.`);
    reasons.push(`${chosen.fit.port.name} congestion moderate (${chosen.fit.waitDays} days waiting).`);
    reasons.push(`Cargo urgency is ${query.urgency} — the laycan tolerates a delayed entry.`);
  } else if (waitSavings > 0.5) {
    action = "negotiate";
    reasons.push(`Only ${waitSavings.toFixed(1)}% expected upside from waiting — not enough to carry market risk.`);
    reasons.push("Target owners now for a small rate concession against firm cargo commitment.");
  } else {
    action = "charter-now";
    reasons.push("Forecast offers no material saving from delay and operating conditions are favourable.");
  }

  if (chosen.fit.status === "warning")
    cautions.push(`Port fit WARNING: ${chosen.fit.reasons[0]}`);
  if (lowConfidence && action !== "partial-charter")
    cautions.push(
      `Forecast confidence is ${forecast.confidence}%. Consider maintaining charter flexibility rather than committing to a long-term contract.`,
    );
  if (chosen.availability.current === "low")
    cautions.push(`${chosen.vessel.name} tonnage list is short — securing capacity may take longer than assumed.`);

  const strategyForAction =
    action === "wait"
      ? strategies[1]
      : action === "partial-charter" || action === "multi-voyage"
        ? strategies[2]
        : strategies[0];

  const baselineCost = strategies[0].expectedCost;
  const cost = chosen.cost;
  const savingsPct =
    ((baselineCost - strategyForAction.expectedCost) / baselineCost) * 100 + (idle.avoidedCost / baselineCost) * 100 * 0.4;
  const savingsUsd = (savingsPct / 100) * baselineCost;
  const score = decisionScore(forecast, chosen, risk, savingsPct);

  const tone =
    action === "avoid-route" ? "critical" : action === "switch-vessel" || action === "switch-port" ? "warning" : action === "wait" || action === "multi-voyage" ? "positive" : "neutral";

  const tree = [
    `Market forecast: ${forecast.regime.toLowerCase()} (${fmtPct(forecast.changePct)} over ${query.horizon}d)`,
    `Forecast confidence ${forecast.confidence}% → ${lowConfidence ? "conservative stance" : "actionable"}`,
    `Port fit ${chosen.fit.port.name}: ${chosen.fit.status.toUpperCase()} (${chosen.vessel.name})`,
    `Congestion: ${chosen.fit.waitDays} days expected waiting`,
    `Cargo urgency: ${query.urgency}`,
    `${chosen.vessel.name} availability: ${chosen.availability.current} (${chosen.availability.d14}/100 @14d)`,
    `→ ${ACTION_LABELS[action]} with ${chosen.vessel.name}`,
    `Expected benefit: ${savingsPct > 0 ? fmtPct(savingsPct) : "risk avoidance"} on total logistics cost`,
  ];

  const contract = recommendContract(query, forecast, cost.total);

  return {
    action,
    label: ACTION_LABELS[action],
    tone,
    headline: strategyForAction.reasoning,
    reasons,
    cautions,
    vessel: chosen,
    alternatives,
    strategies,
    cost,
    baselineCost: { ...cost, total: baselineCost },
    savingsPct,
    savingsUsd,
    risk,
    score,
    forecast,
    tree,
    contract,
    idle,
  };
}

/* --------------------------- 12. SCENARIO SIMULATOR ----------------------- */

export function simulateScenario(q: Query, scenarioId: DemoScenarioId, o: ScenarioOverrides) {
  const base = recommend(q, scenarioId);
  const scenario = recommend(q, scenarioId, o);
  return { base, scenario, changed: base.action !== scenario.action };
}

/* -------------------------- 13. ROUTE PROFITABILITY ----------------------- */

export function routeAnalysis(q: Query, scenarioId: DemoScenarioId) {
  return ORIGINS.flatMap((o) =>
    PORTS.map((p) => ({ o, p })),
  )
    .filter(({ o, p }) => o.commodity.includes(q.cargo) || p)
    .map(({ o, p }) => {
      const query: Query = { ...q, origin: o.id, destination: p.id };
      const evals = evaluateVessels(query, scenarioId).filter((e) => e.feasible);
      const best = evals[0];
      if (!best) return null;
      const sailingDays = o.distanceNm / (best.vessel.speedKn * 24);
      return {
        origin: o,
        port: p,
        vessel: best.vessel,
        distanceNm: o.distanceNm,
        sailingDays: +sailingDays.toFixed(1),
        waitDays: best.fit.waitDays,
        total: best.cost.total,
        perMt: best.cost.perMt,
        riskScore: Math.round(p.congestion * 60 + (o.distanceNm / 10000) * 30),
        score: best.scores.overall,
      };
    })
    .filter(Boolean) as {
    origin: (typeof ORIGINS)[number];
    port: Port;
    vessel: VesselClass;
    distanceNm: number;
    sailingDays: number;
    waitDays: number;
    total: number;
    perMt: number;
    riskScore: number;
    score: number;
  }[];
}

/* ------------------------------- 14. HEATMAP ------------------------------ */

export function marketHeatmap(q: Query, scenarioId: DemoScenarioId) {
  const horizons: Query["horizon"][] = [7, 14, 30, 60];
  const routes = [
    { origin: "australia", destination: "paradip" },
    { origin: "australia", destination: "visakhapatnam" },
    { origin: "indonesia", destination: "paradip" },
    { origin: "indonesia", destination: "gangavaram" },
    { origin: "us", destination: "visakhapatnam" },
    { origin: "mozambique", destination: "dhamra" },
    { origin: "russia", destination: "paradip" },
  ] as const;

  return routes.map((r) => ({
    origin: originById(r.origin),
    port: portById(r.destination),
    cells: horizons.map((h) => {
      const f = forecastFreight({ ...q, origin: r.origin, destination: r.destination, horizon: h }, scenarioId);
      return { horizon: h, changePct: f.changePct, trend: f.trend, volatility: f.volatility, confidence: f.confidence };
    }),
  }));
}

/* ------------------------------- 15. ALERTS ------------------------------- */

export function generateAlerts(scenarioId: DemoScenarioId): Alert[] {
  const s = scenarioById(scenarioId);
  const r = rng(`alerts-${scenarioId}`);
  const seeds: Omit<Alert, "id" | "timestamp">[] = [
    {
      type: "Port congestion",
      severity: s.congestion > 1.2 ? "critical" : "medium",
      title: `Haldia berth queue extending to ${(4.2 * s.congestion).toFixed(1)} days`,
      route: "Indonesia → Haldia",
      port: "haldia",
      impact: `Adds ≈ ${fmtUsd(4.2 * s.congestion * 14200)} of waiting time per Supramax call.`,
      action: "Divert marginal stems to Paradip or Dhamra.",
      early: false,
    },
    {
      type: "Vessel shortage",
      severity: s.availability < 0.8 ? "high" : "low",
      title: "Panamax availability expected to fall over the next 10 days",
      route: "Australia → East Coast India",
      port: null,
      impact: "Charter premium of +6% priced into forward fixtures.",
      action: "Consider securing partial capacity now.",
      early: true,
    },
    {
      type: "Freight volatility",
      severity: s.vol > 1.6 ? "critical" : s.vol > 1 ? "high" : "medium",
      title: `Route volatility index at ${Math.round(s.vol * 34)}/100`,
      route: "All East Coast routes",
      port: null,
      impact: "Point forecasts less reliable; widen confidence bands before committing.",
      action: "Prefer staged chartering over a single fixture.",
      early: false,
    },
    {
      type: "Weather disruption",
      severity: "medium",
      title: "Bay of Bengal swell advisory affecting Sandheads lighterage",
      route: "Any → Sagar-Sandheads",
      port: "sagar",
      impact: "Discharge rate may drop 30–40% for 4 days.",
      action: "Build 1.5 days of weather buffer into laycan.",
      early: true,
    },
    {
      type: "Forecast confidence",
      severity: s.confidence < 60 ? "high" : "low",
      title: `Model confidence at ${s.confidence}% for 60–90 day horizons`,
      route: "All routes",
      port: null,
      impact: "Long-horizon recommendations automatically become more conservative.",
      action: "Rely on ≤30-day horizons for firm commitments.",
      early: false,
    },
    {
      type: "Port infrastructure",
      severity: "high",
      title: "Gopalpur draft limit blocks Panamax and Capesize stems",
      route: "Any → Gopalpur",
      port: "gopalpur",
      impact: "Hard constraint — vessels are eliminated automatically by the port-fit engine.",
      action: "Route larger parcels via Gangavaram or Dhamra.",
      early: false,
    },
    {
      type: "Commodity shock",
      severity: "medium",
      title: "Thermal coal index moved 4.1% week-on-week",
      route: "Indonesia → East Coast India",
      port: null,
      impact: "Cargo programme volumes may be revised, changing tonne-mile demand.",
      action: "Re-run the forecast after the weekly index update.",
      early: true,
    },
    {
      type: "Freight spike",
      severity: s.drift > 0.05 ? "critical" : "low",
      title: "Pacific round-voyage rates firming faster than model baseline",
      route: "Australia → Paradip",
      port: "paradip",
      impact: "Upside risk to any delayed entry strategy.",
      action: "Re-evaluate WAIT recommendations on this lane.",
      early: true,
    },
  ];

  return seeds.map((a, i) => ({
    ...a,
    id: `alert-${i}`,
    timestamp: new Date(DEMO_TODAY.getTime() - Math.floor(r() * 72) * 3600_000).toISOString(),
  }));
}

/* --------------------------- 16. MODEL HEALTH ----------------------------- */

export function modelHealth(scenarioId: DemoScenarioId) {
  const s = scenarioById(scenarioId);
  const r = rng(`health-${scenarioId}`);
  const backtest = Array.from({ length: 24 }, (_, i) => {
    const d = addDays(DEMO_TODAY, -(24 - i) * 7);
    const actual = 17800 * (1 + Math.sin(i / 3) * 0.08 + (r() - 0.5) * 0.05);
    const predicted = actual * (1 + (r() - 0.5) * 0.045);
    return { label: label(d), actual: Math.round(actual), predicted: Math.round(predicted) };
  });
  const errs = backtest.map((b) => Math.abs(b.actual - b.predicted));
  const mae = Math.round(errs.reduce((a, b) => a + b, 0) / errs.length);
  const rmse = Math.round(Math.sqrt(errs.reduce((a, b) => a + b * b, 0) / errs.length));
  const mape = +(
    (backtest.reduce((a, b) => a + Math.abs(b.actual - b.predicted) / b.actual, 0) / backtest.length) *
    100
  ).toFixed(2);
  return {
    status: "Prototype forecasting service — deterministic seeded model",
    lastUpdate: iso(addDays(DEMO_TODAY, -1)),
    observations: 12480,
    missingPct: 1.8,
    freshnessHours: 6,
    confidence: s.confidence,
    mae,
    rmse,
    mape,
    accuracy: +(100 - mape).toFixed(1),
    directional: 78.4,
    backtest,
  };
}

/* ---------------------- 17. CHARTER PORTFOLIO OPTIMIZER ------------------- */

export interface PortfolioLeg {
  id: string;
  origin: Query["origin"];
  destination: Query["destination"];
  cargo: Query["cargo"];
  quantity: number;
  urgency: Query["urgency"];
}

export function optimizePortfolio(legs: PortfolioLeg[], scenarioId: DemoScenarioId, base: Query) {
  const results = legs.map((leg) => {
    const q: Query = { ...base, ...leg, vessel: "auto" };
    const rec = recommend(q, scenarioId);
    return { leg, rec };
  });
  const currentCost = results.reduce((a, b) => a + b.rec.strategies[0].expectedCost, 0);
  const optimisedCost = results.reduce(
    (a, b) => a + Math.min(...b.rec.strategies.map((s) => s.expectedCost)),
    0,
  );
  const spot = results.filter((r) => r.rec.action === "charter-now").length;
  const contracted = results.length - spot;
  return {
    results,
    currentCost,
    optimisedCost,
    savings: currentCost - optimisedCost,
    savingsPct: ((currentCost - optimisedCost) / currentCost) * 100,
    vessels: results.length,
    spot,
    contracted,
    diversification: Math.round(clamp((contracted / Math.max(1, results.length)) * 100, 0, 100)),
  };
}

/* ------------------- 18. RECOMMENDATION CHANGE TRACKER -------------------- */

export function recommendationHistory(q: Query, scenarioId: DemoScenarioId) {
  const ids: DemoScenarioId[] = ["stable", "falling", "falling", "volatile", scenarioId];
  return ids.map((id, i) => {
    const d = addDays(DEMO_TODAY, -(ids.length - 1 - i) * 4);
    const rec = recommend(q, id);
    return {
      date: label(d),
      action: rec.label,
      confidence: rec.forecast.confidence,
      rate: rec.forecast.currentRate,
      reason: rec.reasons[0],
    };
  });
}

/* --------------------------- 19. NL QUERY PARSER -------------------------- */

export function parseNaturalLanguage(text: string, current: Query): { query: Query; parsed: string[] } {
  const t = text.toLowerCase();
  const q: Query = { ...current };
  const parsed: string[] = [];

  const qty = t.match(/([\d,.]+)\s*(k|thousand)?\s*(mt|tonnes|tons|t\b)/);
  if (qty) {
    let n = parseFloat(qty[1].replace(/,/g, ""));
    if (qty[2]) n *= 1000;
    if (n > 500) {
      q.quantity = Math.round(n);
      parsed.push(`Quantity: ${q.quantity.toLocaleString()} MT`);
    }
  }
  for (const c of CARGOES) {
    if (t.includes(c.name.toLowerCase()) || t.includes(c.id.replace("-", " "))) {
      q.cargo = c.id;
      parsed.push(`Cargo: ${c.name}`);
      break;
    }
  }
  for (const o of ORIGINS) {
    if (t.includes(o.name.toLowerCase()) || t.includes(o.id)) {
      q.origin = o.id;
      parsed.push(`Origin: ${o.name}`);
      break;
    }
  }
  for (const p of PORTS) {
    if (t.includes(p.name.toLowerCase()) || t.includes(p.id) || (p.id === "visakhapatnam" && t.includes("vizag"))) {
      q.destination = p.id;
      parsed.push(`Destination: ${p.name}`);
      break;
    }
  }
  for (const v of VESSELS) {
    if (t.includes(v.id)) {
      q.vessel = v.id;
      parsed.push(`Vessel: ${v.name}`);
      break;
    }
  }
  const days = t.match(/(\d+)\s*(day|days)/);
  if (days) {
    const n = parseInt(days[1], 10);
    q.horizon = ([7, 14, 30, 60, 90] as const).reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a), 30);
    parsed.push(`Forecast horizon: ${q.horizon} days`);
  }
  if (/urgent|immediately|asap|critical/.test(t)) {
    q.urgency = "critical";
    parsed.push("Urgency: Critical");
  } else if (/flexible|no rush|whenever/.test(t)) {
    q.urgency = "flexible";
    parsed.push("Urgency: Flexible");
  }
  if (/low.?risk|safe|conservative/.test(t)) parsed.push("Priority: cost + low risk");
  if (/cheap|lowest cost|save/.test(t)) parsed.push("Priority: minimise total logistics cost");

  if (!parsed.length) parsed.push("No parameters detected — using current selection.");
  return { query: q, parsed };
}
