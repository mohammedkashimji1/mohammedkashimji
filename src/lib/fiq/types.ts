// FreightIQ domain types.
// NOTE: this prototype is powered by a deterministic, seeded DEMO data layer.
// Swap the implementations in `engine.ts` for real APIs / ML models later.

export type VesselClassId = "handysize" | "supramax" | "panamax" | "capesize";
export type OriginId = "australia" | "indonesia" | "us" | "mozambique" | "russia";
export type PortId =
  | "paradip"
  | "visakhapatnam"
  | "gangavaram"
  | "gopalpur"
  | "dhamra"
  | "sagar"
  | "haldia";
export type CargoId = "coal" | "iron-ore" | "bauxite" | "fertilizer" | "grain";
export type Urgency = "critical" | "high" | "normal" | "flexible";
export type DemoScenarioId = "falling" | "congestion" | "shortage" | "volatile" | "stable";
export type Horizon = 7 | 14 | 30 | 60 | 90;
export type Role = "operations" | "executive";

export type Severity = "low" | "medium" | "high" | "critical";
export type FitStatus = "pass" | "warning" | "fail";
export type Trend = "rising" | "falling" | "stable" | "volatile";

export interface VesselClass {
  id: VesselClassId;
  name: string;
  dwt: number;
  draft: number; // metres
  loa: number; // metres
  beam: number; // metres
  speedKn: number;
  fuelTpd: number;
  baseDayRate: number; // USD/day, demo baseline
  minCargo: number; // MT
  maxCargo: number; // MT
  routes: string[];
}

export interface Port {
  id: PortId;
  name: string;
  state: string;
  maxDraft: number;
  maxLoa: number;
  maxBeam: number;
  handlingRateTpd: number;
  berths: number;
  congestion: number; // 0..1
  avgWaitDays: number;
  portCostPerCall: number;
  notes: string;
  lat: number;
  lon: number;
}

export interface Origin {
  id: OriginId;
  name: string;
  loadPorts: string;
  distanceNm: number; // to East Coast India reference
  commodity: CargoId[];
  portCostPerCall: number;
}

export interface Cargo {
  id: CargoId;
  name: string;
  stowage: string;
  seasonalPeak: string;
}

export interface Query {
  origin: OriginId;
  destination: PortId;
  cargo: CargoId;
  quantity: number; // MT
  vessel: VesselClassId | "auto";
  horizon: Horizon;
  contractMonths: number;
  urgency: Urgency;
}

export interface RatePoint {
  date: string;
  label: string;
  rate: number | null;
  forecast?: number | null;
  lo?: number | null;
  hi?: number | null;
  bull?: number | null;
  bear?: number | null;
}

export interface Factor {
  label: string;
  impact: number; // -1..1, negative = pushes rates down
  detail: string;
}

export interface Forecast {
  series: RatePoint[];
  currentRate: number;
  horizonRate: number;
  lo: number;
  hi: number;
  changePct: number;
  trend: Trend;
  regime: string;
  volatility: number; // 0..100
  confidence: number; // 0..100
  factors: Factor[];
  bull: number;
  bear: number;
  entryWindow: { start: string; end: string };
  narrative: string;
}

export interface PortFit {
  port: Port;
  vessel: VesselClass;
  status: FitStatus;
  reasons: string[];
  turnaroundDays: number;
  waitDays: number;
}

export interface CostBreakdown {
  freight: number;
  portCost: number;
  waiting: number;
  idle: number;
  repositioning: number;
  handling: number;
  riskPremium: number;
  delayImpact: number;
  total: number;
  perMt: number;
  voyageDays: number;
}

export interface VesselEvaluation {
  vessel: VesselClass;
  fit: PortFit;
  cost: CostBreakdown;
  scores: {
    portFit: number;
    economics: number;
    cargoFit: number;
    turnaround: number;
    idleRisk: number;
    overall: number;
  };
  feasible: boolean;
  notes: string[];
  availability: AvailabilityForecast;
}

export interface AvailabilityForecast {
  vessel: VesselClassId;
  current: "low" | "normal" | "high";
  d7: number; // index 0..100
  d14: number;
  d30: number;
  trend: Trend;
  premiumPct: number;
}

export interface RiskItem {
  key: string;
  label: string;
  score: number; // 0..100 (higher = riskier)
  severity: Severity;
  detail: string;
}

export interface RiskProfile {
  overall: number;
  severity: Severity;
  items: RiskItem[];
}

export type ActionId =
  | "charter-now"
  | "wait"
  | "partial-charter"
  | "lock-in-rate"
  | "negotiate"
  | "avoid-route"
  | "switch-vessel"
  | "switch-port"
  | "multi-voyage";

export interface StrategyOption {
  id: "charter-now" | "wait" | "partial-charter";
  title: string;
  expectedRate: number;
  expectedCost: number;
  savingsPct: number;
  risk: Severity;
  confidence: number;
  feasibility: string;
  contractMonths: number;
  reasoning: string;
}

export interface Decision {
  id: string;
  createdAt: string;
  query: Query;
  action: ActionId;
  actionLabel: string;
  vessel: VesselClassId;
  expectedRate: number;
  expectedCost: number;
  savingsPct: number;
  risk: Severity;
  confidence: number;
  score: number;
  reasons: string[];
  entryWindow: { start: string; end: string };
  scenario: DemoScenarioId;
  outcome: "open" | "executed" | "superseded";
}

export interface DecisionScore {
  overall: number;
  economic: number;
  portFit: number;
  confidence: number;
  operational: number;
  risk: number;
}

export interface Recommendation {
  action: ActionId;
  label: string;
  tone: "positive" | "warning" | "critical" | "neutral";
  headline: string;
  reasons: string[];
  cautions: string[];
  vessel: VesselEvaluation;
  alternatives: VesselEvaluation[];
  strategies: StrategyOption[];
  cost: CostBreakdown;
  baselineCost: CostBreakdown;
  savingsPct: number;
  savingsUsd: number;
  risk: RiskProfile;
  score: DecisionScore;
  forecast: Forecast;
  tree: string[];
  contract: ContractOption[];
  idle: IdlePlan;
}

export interface ContractOption {
  id: "spot" | "short" | "medium" | "multi";
  name: string;
  rateExposure: string;
  flexibility: string;
  expectedCost: number;
  marketRisk: Severity;
  volumeCommitment: string;
  operationalRisk: Severity;
  savingsPct: number;
  recommended: boolean;
  reasoning: string;
}

export interface IdlePlan {
  idleDays: number;
  idleCost: number;
  action: string;
  avoidedCost: number;
  options: { label: string; benefit: string; saving: number }[];
}

export interface Alert {
  id: string;
  type: string;
  severity: Severity;
  title: string;
  timestamp: string;
  route: string;
  port: PortId | null;
  impact: string;
  action: string;
  early: boolean;
}

export interface CongestionForecast {
  port: PortId;
  points: { label: string; congestion: number; waitDays: number; confidence: number; costImpact: number }[];
}

export interface ScenarioOverrides {
  ratePct: number; // -20..30
  congestion: "low" | "medium" | "high";
  quantity: number;
  fuelPct: number; // -20..40
  availability: "low" | "normal" | "high";
  contractMonths: number;
}
