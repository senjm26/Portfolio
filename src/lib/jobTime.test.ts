// Run with `npm test` (Node's built-in test runner; Node strips the types itself)
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/press-brake-time-studies.json" with { type: "json" };
import small from "../data/press-brake-model.json" with { type: "json" };
import {
  BENDS_MAX,
  BENDS_MIN,
  MATERIALS,
  bendingTonsPerFoot,
  cycleTotals,
  formatHMm,
  formatMmSs,
  isLongInspection,
  machineTonnage,
  machinesForBend,
  median,
  modelTerms,
  percentDifference,
  predictJobTime,
  stepAverages,
  validateInputs,
} from "./jobTime.ts";
import type { JobInputs, JobTimeModel } from "./jobTime.ts";

const model = data.model as JobTimeModel;
const cleanup = data.model.cleanupSeconds.coefficients.intercept;
const thicknesses = [0.03, ...data.meta.thicknessesIn];
const base: JobInputs = { material: "Steel", thicknessIn: 0.125, bends: 3, quantity: 10 };
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) < tol;

test("matches the formula worked by hand", () => {
  const p = predictJobTime(model, base);
  const s = data.model.setupSeconds.coefficients;
  const r = data.model.secondsPerPart.coefficients;
  const setup = s.intercept + 3 * s.bends + 0.125 * s.thicknessIn + s["material:Steel"];
  const perPart = r.intercept + 3 * r.bends + 0.125 * r.thicknessIn + r["material:Steel"];
  assert.ok(close(p.setupSeconds, setup));
  assert.ok(close(p.secondsPerPart, perPart));
  assert.ok(close(p.cleanupSeconds, cleanup));
  assert.ok(close(p.totalSeconds, setup + 10 * perPart + cleanup));
});

test("aluminum is the baseline with no material term", () => {
  const al = predictJobTime(model, { ...base, material: "Aluminum" });
  const s = data.model.setupSeconds.coefficients;
  assert.ok(close(al.setupSeconds, s.intercept + 3 * s.bends + 0.125 * s.thicknessIn));
  assert.equal(modelTerms(model.setupSeconds, { ...base, material: "Aluminum" }).length, 3);
});

test("the model has no bends × thickness term", () => {
  for (const fit of [data.model.setupSeconds, data.model.secondsPerPart]) {
    assert.ok(!("bends_x_thicknessIn" in fit.coefficients));
  }
  assert.ok(!("bends_x_thicknessIn" in data.model.features));
  // Steel's setup offset is negative on purpose: stiff steel springs back less
  assert.ok(data.model.setupSeconds.coefficients["material:Steel"] < 0);
});

test("reproduces the model's worked example", () => {
  const ex = data.model.workedExample;
  const p = predictJobTime(model, { material: ex.material as JobInputs["material"], thicknessIn: ex.thicknessIn, bends: ex.bends, quantity: ex.quantity });
  assert.equal(Math.round(p.setupSeconds), ex.setupSeconds);
  assert.equal(+p.secondsPerPart.toFixed(1), ex.secondsPerPart);
  assert.equal(Math.round(p.cleanupSeconds), ex.cleanupSeconds);
  assert.equal(Math.round(p.totalSeconds), ex.totalSeconds);
});

test("the worked example's terms add up to the prediction", () => {
  for (const material of MATERIALS) {
    const inputs = { ...base, material };
    const p = predictJobTime(model, inputs);
    const sum = (terms: ReturnType<typeof modelTerms>) => terms.reduce((a, t) => a + t.seconds, 0);
    assert.ok(close(sum(modelTerms(model.setupSeconds, inputs)), p.setupSeconds));
    assert.ok(close(sum(modelTerms(model.secondsPerPart, inputs)), p.secondsPerPart));
  }
});

test("more bends never decreases time", () => {
  for (const material of MATERIALS) {
    for (const thicknessIn of thicknesses) {
      for (let bends = BENDS_MIN; bends < BENDS_MAX; bends++) {
        const a = predictJobTime(model, { ...base, material, thicknessIn, bends });
        const b = predictJobTime(model, { ...base, material, thicknessIn, bends: bends + 1 });
        assert.ok(b.setupSeconds >= a.setupSeconds, `setup, ${material} ${thicknessIn} in ${bends} bends`);
        assert.ok(b.secondsPerPart >= a.secondsPerPart, `per part, ${material} ${thicknessIn} in ${bends} bends`);
        assert.ok(b.totalSeconds >= a.totalSeconds);
      }
    }
  }
});

test("thicker material never decreases time", () => {
  for (const material of MATERIALS) {
    for (let bends = BENDS_MIN; bends <= BENDS_MAX; bends++) {
      for (let i = 0; i < thicknesses.length - 1; i++) {
        const a = predictJobTime(model, { ...base, material, bends, thicknessIn: thicknesses[i] });
        const b = predictJobTime(model, { ...base, material, bends, thicknessIn: thicknesses[i + 1] });
        assert.ok(b.setupSeconds >= a.setupSeconds);
        assert.ok(b.secondsPerPart >= a.secondsPerPart);
        assert.ok(b.totalSeconds >= a.totalSeconds);
      }
    }
  }
});

test("quantity scales only the run portion", () => {
  const one = predictJobTime(model, { ...base, quantity: 1 });
  const fifty = predictJobTime(model, { ...base, quantity: 50 });
  assert.equal(fifty.setupSeconds, one.setupSeconds);
  assert.equal(fifty.cleanupSeconds, one.cleanupSeconds);
  assert.equal(fifty.secondsPerPart, one.secondsPerPart);
  assert.ok(close(fifty.runSeconds, 50 * one.runSeconds));
  assert.ok(close(fifty.totalSeconds - one.totalSeconds, 49 * one.secondsPerPart));
});

test("copper takes longer than aluminum and steel for the same job", () => {
  for (const thicknessIn of thicknesses) {
    for (let bends = BENDS_MIN; bends <= BENDS_MAX; bends++) {
      for (const quantity of [1, 10, 100]) {
        const inputs = { ...base, thicknessIn, bends, quantity };
        const copper = predictJobTime(model, { ...inputs, material: "Copper" }).totalSeconds;
        assert.ok(copper > predictJobTime(model, { ...inputs, material: "Aluminum" }).totalSeconds);
        assert.ok(copper > predictJobTime(model, { ...inputs, material: "Steel" }).totalSeconds);
      }
    }
  }
});

test("the page's small model file matches the full dataset", () => {
  assert.deepEqual(small.meta, data.meta);
  assert.deepEqual(small.model, data.model);
  const { meanTotalErrorPct, within10Pct, ...analysis } = small.analysis;
  assert.deepEqual(analysis, data.analysis);
  // The stat card rounds this to ~6%
  assert.equal(Math.round(meanTotalErrorPct), 6);
  assert.equal(within10Pct, 80);
});

test("predictions land near the studies' standard times", () => {
  const errors = data.studies.map((s) => {
    const p = predictJobTime(model, {
      material: s.material as JobInputs["material"],
      thicknessIn: s.thicknessIn,
      bends: s.bendsPerPart,
      quantity: s.quantity,
    });
    return Math.abs(percentDifference(p.totalSeconds, s.totals.standardSeconds));
  });
  assert.ok(Math.max(...errors) < 40);
  assert.ok(errors.reduce((a, b) => a + b, 0) / errors.length < 15);
});

test("validation accepts good input and explains bad input", () => {
  const good = validateInputs({ material: "Copper", thicknessIn: "0.063", bends: "2", quantity: "25" });
  assert.deepEqual(good, { ok: true, inputs: { material: "Copper", thicknessIn: 0.063, bends: 2, quantity: 25 } });

  const bad = validateInputs({ material: "Titanium", thicknessIn: "0.75", bends: "2.5", quantity: "0" });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.deepEqual(Object.keys(bad.errors).sort(), ["bends", "material", "quantity", "thicknessIn"]);

  const blank = validateInputs({ material: "Steel", thicknessIn: "", bends: "", quantity: "" });
  assert.equal(blank.ok, false);
});

test("formats times and summarizes run cycles", () => {
  assert.equal(formatMmSs(125), "2:05");
  assert.equal(formatMmSs(59.6), "1:00");
  assert.equal(formatHMm(4810), "1:20");
  assert.equal(formatHMm(59), "0:01");
  assert.deepEqual(stepAverages([[2, 4], [4, 8]]), [3, 6]);
  assert.deepEqual(cycleTotals([[2, 4], [4, 8]]), [6, 12]);
  assert.equal(percentDifference(110, 100), 10);
});

test("flags inspections over twice the median", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  const times = [20, 22, 21, 19, 60];
  assert.equal(isLongInspection(60, times), true);
  assert.equal(isLongInspection(42, times), false);
});

test("studies use the new fields and their totals agree", () => {
  for (const s of data.studies) {
    assert.ok(!("partLengthIn" in s), `${s.id} still has partLengthIn`);
    assert.ok(!("cycleScrapped" in s.run), `${s.id} still has cycleScrapped`);
    assert.ok(!("secondsPerGoodPart" in s.totals), `${s.id} still has secondsPerGoodPart`);
    // Scrap only happens while dialing in the first part: every run cycle is a good part
    const { cycles } = s.run;
    assert.equal(cycles.length, s.quantity, s.id);
    assert.ok(s.partsScrapped >= 0 && s.partsScrapped <= 2, s.id);
    const run = cycleTotals(cycles).reduce((a, b) => a + b, 0);
    assert.equal(run, s.totals.runSeconds, s.id);
    assert.ok(close(run / s.quantity, s.totals.secondsPerPart, 0.06), s.id);
    assert.equal(s.totals.setupSeconds + s.totals.runSeconds + s.totals.cleanupSeconds, s.totals.standardSeconds, s.id);
    assert.ok(data.meta.machines.includes(s.machine), s.id);
  }
});

test("bending force follows 575 t² / V with V = 8t", () => {
  const props = data.meta.materialProperties;
  for (const t of thicknesses) {
    for (const m of MATERIALS) {
      const factor = props[m].tonnage_factor;
      assert.ok(close(bendingTonsPerFoot(t, factor), 71.875 * t * factor));
    }
  }
  // 0.25 in mild steel: about 18 tons per foot
  assert.ok(close(bendingTonsPerFoot(0.25, 1), 17.96875));
});

test("picks the press brakes rated for a 4 ft bend", () => {
  assert.equal(machineTonnage("Press Brake 3 (175-ton)"), 175);
  const machines = data.meta.machines;
  // 0.5 in steel over 4 ft needs ~144 tons: only the 175 and 250 ton machines
  assert.deepEqual(machinesForBend(machines, bendingTonsPerFoot(0.5, 1), 4), machines.slice(2));
  // Thin aluminum fits every machine
  assert.deepEqual(machinesForBend(machines, bendingTonsPerFoot(0.04, 0.55), 4), machines);
});
