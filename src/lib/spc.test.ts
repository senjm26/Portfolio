// Run with `npm test`. Expected values were worked out by hand from the dataset.
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/press-brake-time-studies.json" with { type: "json" };
import { imrLimits, jobPerformance, movingRanges, withinJob, type SpcStudy } from "./spc.ts";
import { angleFixes, bentPartCount, type JobTimeModel } from "./jobTime.ts";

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

test("job performance chart: limits from the 60 jobs with no delay, 8 flagged", () => {
  const chart = jobPerformance(studies, model);
  assert.equal(chart.points.length, 80);
  assert.equal(chart.baselineCount, 60);
  near(chart.limits.cl, 1.007, 0.001);
  near(chart.limits.ucl, 1.279, 0.001);
  near(chart.limits.lcl, 0.734, 0.001);
  assert.deepEqual(chart.summary, { flagged: 8, flaggedWithDelay: 8, falseAlarms: 0, delaysInside: 12 });
  // All 8 land above the upper limit, which the page copy says
  assert.ok(chart.points.filter((p) => p.flagged).every((p) => p.ratio > chart.limits.ucl));
  // Sorted by date, then id
  for (let i = 1; i < chart.points.length; i++) {
    const [a, b] = [chart.points[i - 1], chart.points[i]];
    assert.ok(a.date < b.date || (a.date === b.date && a.id < b.id));
  }
});

test("within-job chart for PB-TS-057 flags part 8, the over-bent part", () => {
  const chart = withinJob(studies.find((s) => s.id === "PB-TS-057")!);
  assert.ok(chart);
  near(chart.limits.cl, 49.4, 0.05);
  near(chart.limits.ucl, 66.8, 0.1);
  const flaggedParts = chart.flagged.flatMap((f, i) => (f ? [i + 1] : []));
  assert.deepEqual(flaggedParts, [8]);
  assert.equal(chart.fixes[7], "over-bent");
  // The other long inspection is the under-bent part
  assert.deepEqual(chart.fixes.flatMap((f, i) => (f ? [[i + 1, f]] : [])), [[8, "over-bent"], [16, "under-bent"]]);
});

test("long inspections go to over-bent parts first, then under-bent", () => {
  const obs = ["1 part over-bent; hammered out at inspection", "2 parts under-bent; put back in the press and re-hit"];
  assert.equal(bentPartCount(obs, "over-bent"), 1);
  assert.equal(bentPartCount(obs, "under-bent"), 2);
  assert.equal(bentPartCount([], "over-bent"), 0);
  // Median 5, so anything over 10 s is long: 30 is over-bent, 20 and 15 under-bent, 12 left generic
  assert.deepEqual(angleFixes([4, 5, 30, 4, 12, 5, 15, 4, 20], obs), [
    null, null, "over-bent", null, "angle fixed", null, "under-bent", null, "under-bent",
  ]);
});

test("within-job chart is skipped for jobs under 8 parts", () => {
  const short = studies.find((s) => s.run.cycles.length < 8)!;
  assert.equal(withinJob(short), null);
});
