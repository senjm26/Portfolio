// Writes src/data/press-brake-model.json: the meta, model and analysis keys of the full
// time-study dataset, without the ~80 studies. The calculator page imports this small
// file up front and loads the studies only when the viewer is about to scroll in.
// Also stores the calculator's average error against the studies and the share within
// 10%, so the stat card and accuracy note don't need the studies either. Run by predev/prebuild.
import { readFile, writeFile } from "node:fs/promises";
import { predictJobTime, percentDifference } from "../src/lib/jobTime.ts";

const src = new URL("../src/data/press-brake-time-studies.json", import.meta.url);
const out = new URL("../src/data/press-brake-model.json", import.meta.url);

const { meta, model, analysis, studies } = JSON.parse(await readFile(src, "utf8"));

const errors = studies.map((s) =>
  Math.abs(
    percentDifference(
      predictJobTime(model, { material: s.material, thicknessIn: s.thicknessIn, bends: s.bendsPerPart, quantity: s.quantity })
        .totalSeconds,
      s.totals.standardSeconds
    )
  )
);
const meanTotalErrorPct = +(errors.reduce((a, b) => a + b, 0) / errors.length).toFixed(2);
const within10Pct = +((errors.filter((e) => e <= 10).length / errors.length) * 100).toFixed(1);

const json = JSON.stringify({ meta, model, analysis: { ...analysis, meanTotalErrorPct, within10Pct } }, null, 2) + "\n";
const previous = await readFile(out, "utf8").catch(() => "");
if (json !== previous) await writeFile(out, json);
console.log(`press-brake-model.json: ${(json.length / 1024).toFixed(1)} KB, mean total error ${meanTotalErrorPct}%, ${within10Pct}% within 10%`);
