// Calculation logic for the press brake job-time demo. Pure functions only, so the
// page and the unit tests (jobTime.test.ts) share exactly the same math.

export type Material = "Aluminum" | "Copper" | "Steel";

export const MATERIALS: Material[] = ["Aluminum", "Copper", "Steel"];
export const THICKNESS_MIN = 0.03;
export const THICKNESS_MAX = 0.5;
export const BENDS_MIN = 1;
export const BENDS_MAX = 8;

// Coefficients as they appear in the JSON. Material terms are keyed
// "material:Copper" etc.; Aluminum is the baseline and has no term.
export interface LinearModel {
  coefficients: Record<string, number>;
  r2?: number;
  meanAbsPctError?: number;
}

export interface JobTimeModel {
  setupSeconds: LinearModel;
  secondsPerPart: LinearModel;
  cleanupSeconds: LinearModel;
}

export interface JobInputs {
  material: Material;
  thicknessIn: number;
  bends: number;
  quantity: number;
}

export interface JobPrediction {
  setupSeconds: number;
  secondsPerPart: number;
  runSeconds: number;
  cleanupSeconds: number;
  totalSeconds: number;
}

function evaluate(model: LinearModel, { material, thicknessIn, bends }: JobInputs): number {
  const c = model.coefficients;
  return (
    (c.intercept ?? 0) +
    bends * (c.bends ?? 0) +
    thicknessIn * (c.thicknessIn ?? 0) +
    (c[`material:${material}`] ?? 0)
  );
}

export function predictJobTime(model: JobTimeModel, inputs: JobInputs): JobPrediction {
  const setupSeconds = evaluate(model.setupSeconds, inputs);
  const secondsPerPart = evaluate(model.secondsPerPart, inputs);
  const cleanupSeconds = model.cleanupSeconds.coefficients.intercept;
  const runSeconds = inputs.quantity * secondsPerPart;
  return {
    setupSeconds,
    secondsPerPart,
    runSeconds,
    cleanupSeconds,
    totalSeconds: setupSeconds + runSeconds + cleanupSeconds,
  };
}

// Raw form values are strings; returns parsed inputs or one message per bad field
export type FieldErrors = Partial<Record<keyof JobInputs, string>>;

export function validateInputs(raw: {
  material: string;
  thicknessIn: string;
  bends: string;
  quantity: string;
}): { ok: true; inputs: JobInputs } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};

  if (!MATERIALS.includes(raw.material as Material)) {
    errors.material = "Pick aluminum, copper, or steel.";
  }

  const thicknessIn = Number(raw.thicknessIn);
  if (raw.thicknessIn.trim() === "" || !Number.isFinite(thicknessIn)) {
    errors.thicknessIn = "Enter a thickness in inches, like 0.125.";
  } else if (thicknessIn < THICKNESS_MIN || thicknessIn > THICKNESS_MAX) {
    errors.thicknessIn = `Thickness must be between ${THICKNESS_MIN.toFixed(3)} and ${THICKNESS_MAX.toFixed(3)} in, the range the studies cover.`;
  }

  const bends = Number(raw.bends);
  if (raw.bends.trim() === "" || !Number.isInteger(bends) || bends < BENDS_MIN || bends > BENDS_MAX) {
    errors.bends = `Bends per part must be a whole number from ${BENDS_MIN} to ${BENDS_MAX}.`;
  }

  const quantity = Number(raw.quantity);
  if (raw.quantity.trim() === "" || !Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = "Quantity must be a whole number of 1 or more.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, inputs: { material: raw.material as Material, thicknessIn, bends, quantity } };
}

// Signed percent difference of the prediction from the actual standard time
export function percentDifference(predicted: number, actual: number): number {
  return ((predicted - actual) / actual) * 100;
}

// 125 -> "2:05"
export function formatMmSs(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

// 4810 -> "1:20"
export function formatHMm(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const h = Math.floor(totalMinutes / 60);
  return `${h}:${String(totalMinutes % 60).padStart(2, "0")}`;
}

// Per-step average across all timed parts (cycles are rows of parts, one value per step)
export function stepAverages(cycles: number[][]): number[] {
  if (cycles.length === 0) return [];
  return cycles[0].map((_, step) => cycles.reduce((sum, cycle) => sum + cycle[step], 0) / cycles.length);
}

export function cycleTotals(cycles: number[][]): number[] {
  return cycles.map((cycle) => cycle.reduce((a, b) => a + b, 0));
}

// Each term of one model's sum, in the order the worked example shows them.
// The material term is listed only for copper and steel (aluminum is the baseline).
export interface ModelTerm {
  feature: string;
  coefficient: number;
  value: number;
  seconds: number;
}

export function modelTerms(model: LinearModel, { material, thicknessIn, bends }: JobInputs): ModelTerm[] {
  const c = model.coefficients;
  const values: [string, number][] = [
    ["intercept", 1],
    ["bends", bends],
    ["thicknessIn", thicknessIn],
  ];
  if (`material:${material}` in c) values.push([`material:${material}`, 1]);
  return values.map(([feature, value]) => ({
    feature,
    coefficient: c[feature] ?? 0,
    value,
    seconds: (c[feature] ?? 0) * value,
  }));
}

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Inspections over twice the study's median: an angle fixed at inspection
export function isLongInspection(seconds: number, inspectionTimes: number[]): boolean {
  return seconds > 2 * median(inspectionTimes);
}

// "1 part over-bent; ..." -> 1, from a study's observations (0 when not mentioned)
export function bentPartCount(observations: string[], kind: "over-bent" | "under-bent"): number {
  const line = observations.find((o) => o.includes(kind));
  return line ? Number(line.match(/\d+/)?.[0] ?? 0) : 0;
}

export type AngleFix = "over-bent" | "under-bent" | "angle fixed";

// The observations count over-bent and under-bent parts but don't say which part each
// was. Hammering out takes longer than a re-hit, so the longest inspections go to the
// over-bent parts, the next to the under-bent ones; any extra long ones stay generic.
export function angleFixes(inspectionTimes: number[], observations: string[]): (AngleFix | null)[] {
  const over = bentPartCount(observations, "over-bent");
  const under = bentPartCount(observations, "under-bent");
  const fixes: (AngleFix | null)[] = inspectionTimes.map(() => null);
  inspectionTimes
    .map((seconds, i) => ({ seconds, i }))
    .filter(({ seconds }) => isLongInspection(seconds, inspectionTimes))
    .sort((a, b) => b.seconds - a.seconds)
    .forEach(({ i }, rank) => {
      fixes[i] = rank < over ? "over-bent" : rank < over + under ? "under-bent" : "angle fixed";
    });
  return fixes;
}

export const ANGLE_FIX_LABELS: Record<AngleFix, string> = {
  "over-bent": "over-bent, hammered out",
  "under-bent": "under-bent, re-hit",
  "angle fixed": "angle fixed at inspection",
};

// Air-bending force: tons per foot = 575 × t² / V × material factor, with the V-die
// opening V = 8t, which simplifies to 71.875 × t × factor
export const DIE_OPENING_RATIO = 8;

export function bendingTonsPerFoot(thicknessIn: number, tonnageFactor: number): number {
  const v = DIE_OPENING_RATIO * thicknessIn;
  return ((575 * thicknessIn ** 2) / v) * tonnageFactor;
}

// "Press Brake 3 (175-ton)" -> 175
export function machineTonnage(machine: string): number {
  const match = machine.match(/(\d+)-ton/);
  return match ? Number(match[1]) : NaN;
}

// The machines rated for a bend of the given length at this force
export function machinesForBend<T extends string>(machines: T[], tonsPerFoot: number, bendLengthFt: number): T[] {
  return machines.filter((m) => machineTonnage(m) >= tonsPerFoot * bendLengthFt);
}
