// Statistical process control for the time studies: individuals and moving range (I-MR)
// charts and a scrap p-chart. Pure functions, tested in spc.test.ts.
import { cycleTotals, predictJobTime, type JobTimeModel, type Material } from "./jobTime.ts";

// Standard I-MR constants for a moving range of 2: 3 / d2 = 2.66, D4 = 3.267
export const IMR_E2 = 2.66;
export const MR_D4 = 3.267;

export interface ImrLimits {
  cl: number;
  mrBar: number;
  ucl: number;
  lcl: number;
  uclMr: number;
}

// |x[i] - x[i-1]|, one shorter than the series
export function movingRanges(values: number[]): number[] {
  return values.slice(1).map((v, i) => Math.abs(v - values[i]));
}

export function imrLimits(values: number[]): ImrLimits {
  const cl = values.reduce((a, b) => a + b, 0) / values.length;
  const mr = movingRanges(values);
  const mrBar = mr.reduce((a, b) => a + b, 0) / mr.length;
  return { cl, mrBar, ucl: cl + IMR_E2 * mrBar, lcl: cl - IMR_E2 * mrBar, uclMr: MR_D4 * mrBar };
}

export const outsideLimits = (v: number, limits: { ucl: number; lcl: number }) => v > limits.ucl || v < limits.lcl;

// The fields of a study the charts read
export interface SpcStudy {
  id: string;
  date: string;
  material: Material;
  thicknessIn: number;
  bendsPerPart: number;
  quantity: number;
  partsScrapped: number;
  run: { cycles: number[][]; cycleScrapped: boolean[] };
  delays: { note: string }[];
  totals: { standardSeconds: number; delaySeconds: number };
}

export const byDateThenId = <T extends { date: string; id: string }>(a: T, b: T) =>
  a.date.localeCompare(b.date) || a.id.localeCompare(b.id);

export interface JobPoint {
  id: string;
  date: string;
  ratio: number;
  delaySeconds: number;
  delayNotes: string[];
  flagged: boolean;
}

// Chart 1: each job's actual time, delays included, over what the calculator predicted.
// The limits come only from jobs with no logged delay, so they describe the normal process.
export function jobPerformance(studies: SpcStudy[], model: JobTimeModel) {
  const sorted = [...studies].sort(byDateThenId);
  const ratios = sorted.map((s) => {
    const predicted = predictJobTime(model, {
      material: s.material,
      thicknessIn: s.thicknessIn,
      bends: s.bendsPerPart,
      quantity: s.quantity,
    }).totalSeconds;
    return (s.totals.standardSeconds + s.totals.delaySeconds) / predicted;
  });
  const baseline = ratios.filter((_, i) => sorted[i].totals.delaySeconds === 0);
  const limits = imrLimits(baseline);
  const points: JobPoint[] = sorted.map((s, i) => ({
    id: s.id,
    date: s.date,
    ratio: ratios[i],
    delaySeconds: s.totals.delaySeconds,
    delayNotes: s.delays.map((d) => d.note),
    flagged: outsideLimits(ratios[i], limits),
  }));
  const flagged = points.filter((p) => p.flagged);
  return {
    points,
    limits,
    movingRanges: movingRanges(ratios),
    baselineCount: baseline.length,
    summary: {
      flagged: flagged.length,
      flaggedWithDelay: flagged.filter((p) => p.delaySeconds > 0).length,
      falseAlarms: flagged.filter((p) => p.delaySeconds === 0).length,
      delaysInside: points.filter((p) => !p.flagged && p.delaySeconds > 0).length,
    },
  };
}

// Chart 2: one study's cycle totals, part by part
export const MIN_CYCLES_FOR_IMR = 8;

export function withinJob(study: Pick<SpcStudy, "run">) {
  const totals = cycleTotals(study.run.cycles);
  if (totals.length < MIN_CYCLES_FOR_IMR) return null;
  const limits = imrLimits(totals);
  return {
    totals,
    limits,
    movingRanges: movingRanges(totals),
    scrapped: study.run.cycleScrapped,
    flagged: totals.map((t) => outsideLimits(t, limits)),
  };
}

// Chart 3: share of parts run that were scrapped. Limits widen for small jobs.
export function scrapPChart(studies: SpcStudy[]) {
  const sorted = [...studies].sort(byDateThenId);
  const scrapped = sorted.reduce((a, s) => a + s.partsScrapped, 0);
  const run = sorted.reduce((a, s) => a + s.quantity + s.partsScrapped, 0);
  const pBar = scrapped / run;
  const points = sorted.map((s) => {
    const n = s.quantity + s.partsScrapped;
    const p = s.partsScrapped / n;
    const sigma = Math.sqrt((pBar * (1 - pBar)) / n);
    const ucl = pBar + 3 * sigma;
    const lcl = Math.max(0, pBar - 3 * sigma);
    return { id: s.id, date: s.date, p, n, scrapped: s.partsScrapped, ucl, lcl, flagged: p > ucl || p < lcl };
  });
  return { pBar, points };
}
