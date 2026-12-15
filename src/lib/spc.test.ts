// Run with `npm test`. Expected values were worked out by hand from the dataset.
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/press-brake-time-studies.json" with { type: "json" };
import { imrLimits, jobPerformance, movingRanges, scrapPChart, withinJob, type SpcStudy } from "./spc.ts";
import type { JobTimeModel } from "./jobTime.ts";

const model = data.model as JobTimeModel;
const studies = data.studies as SpcStudy[];
const near = (actual: number, expected: number, tol: number) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} not within ${tol} of ${expected}`);

test("I-MR limits use 2.66 and 3.267 times the average moving range", () => {
  const values = [10, 12, 11, 15, 12];
  assert.deepEqual(movingRanges(values), [2, 1, 4, 3]);
  const l = imrLimits(values);
  near(l.cl, 12, 1e-9);
  near(l.mrBar, 2.5, 1e-9);
  near(l.ucl, 12 + 2.66 * 2.5, 1e-9);
  near(l.lcl, 12 - 2.66 * 2.5, 1e-9);
  near(l.uclMr, 3.267 * 2.5, 1e-9);
});

test("job performance chart: limits from the 58 jobs with no delay, 15 flagged", () => {
  const chart = jobPerformance(studies, model);
  assert.equal(chart.points.length, 80);
  assert.equal(chart.baselineCount, 58);
  near(chart.limits.cl, 1.013, 0.001);
  near(chart.limits.ucl, 1.242, 0.001);
  near(chart.limits.lcl, 0.784, 0.001);
  assert.deepEqual(chart.summary, { flagged: 15, flaggedWithDelay: 14, falseAlarms: 1, delaysInside: 8 });
  // Sorted by date, then id
  for (let i = 1; i < chart.points.length; i++) {
    const [a, b] = [chart.points[i - 1], chart.points[i]];
    assert.ok(a.date < b.date || (a.date === b.date && a.id < b.id));
  }
});

test("within-job chart for PB-TS-037 flags part 31", () => {
  const chart = withinJob(studies.find((s) => s.id === "PB-TS-037")!);
  assert.ok(chart);
  near(chart.limits.cl, 64.8, 0.05);
  near(chart.limits.ucl, 88.8, 0.05);
  const flaggedParts = chart.flagged.flatMap((f, i) => (f ? [i + 1] : []));
  assert.deepEqual(flaggedParts, [31]);
});

test("within-job chart is skipped for jobs under 8 parts", () => {
  const short = studies.find((s) => s.run.cycles.length < 8)!;
  assert.equal(withinJob(short), null);
});

test("scrap p-chart: p-bar about 0.037, PB-TS-016 above the upper limit", () => {
  const chart = scrapPChart(studies);
  near(chart.pBar, 0.037, 0.0005);
  assert.deepEqual(
    chart.points.filter((p) => p.flagged).map((p) => p.id),
    ["PB-TS-016"]
  );
  assert.ok(chart.points.every((p) => p.lcl >= 0));
});
