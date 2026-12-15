"use client";

import ControlChart, { ChartTable } from "./ControlChart";
import { Legend } from "./SpcSection";
import { IMR_E2, MIN_CYCLES_FOR_IMR, withinJob } from "@/lib/spc";
import { plural } from "@/lib/plural";
import { ANGLE_FIX_LABELS } from "@/lib/jobTime";
import type { TimeStudy } from "./data";

// I-MR chart of one study's cycle totals, under the run grid
const sec = (v: number) => `${v.toFixed(1)} s`;

export default function WithinJobChart({ study }: { study: TimeStudy }) {
  const chart = withinJob(study);

  if (!chart) {
    return (
      <p className="mt-4 rounded-sm border border-dashed border-ink/20 px-4 py-3 text-sm text-ink/65">
        No cycle time chart for this job: it ran {plural(study.run.cycles.length, "part")}, and the chart needs at least{" "}
        {MIN_CYCLES_FOR_IMR} for its limits to mean much.
      </p>
    );
  }

  const { totals, limits, flagged, fixes } = chart;
  const flaggedParts = flagged.flatMap((f, i) => (f ? [i + 1] : []));
  const what = (i: number) => (fixes[i] ? ANGLE_FIX_LABELS[fixes[i]] : null);
  const describe = (part: number) => `part ${part}${what(part - 1) ? ` (${what(part - 1)})` : ""}`;

  return (
    <figure className="mt-6 rounded-sm border border-ink/15 p-4">
      <figcaption>
        <span className="block font-display text-lg text-ink">Cycle time chart for this job</span>
        <span className="block text-sm text-ink/65">
          Each part&apos;s cycle total against limits from this job (mean ± {IMR_E2} × average moving range).{" "}
          {flaggedParts.length
            ? `Outside the limits: ${flaggedParts.map(describe).join(", ")}.`
            : "Every part stayed inside the limits."}{" "}
          {fixes.some((f) => f === "over-bent" || f === "under-bent") &&
            "The observations count over-bent and under-bent parts but not which ones, so the longest inspections are matched to over-bent parts first, since hammering out takes longer than a re-hit."}
        </span>
      </figcaption>
      <Legend />
      <div className="mt-3">
        <ControlChart
          ariaLabel={`Cycle time I-MR chart for ${study.id}, ${totals.length} parts. Center line ${sec(limits.cl)}, upper limit ${sec(limits.ucl)}, lower limit ${sec(limits.lcl)}. Outside the limits: ${flaggedParts.length ? flaggedParts.map(describe).join(", ") : "none"}.`}
          xLabel="Part, in the order run"
          xTickEvery={5}
          height={200}
          points={totals.map((t, i) => ({
            key: String(i),
            value: t,
            flagged: flagged[i],
            label: flagged[i] ? `Part ${i + 1}${fixes[i] ? `, ${fixes[i]}` : ""}` : undefined,
            tip: [`Part ${i + 1}: cycle total ${t} s`, ...(what(i) ? [`Inspection ran long: ${what(i)}`] : [])],
          }))}
          limits={limits}
          mr={{ values: chart.movingRanges, uclMr: limits.uclMr }}
          format={(v) => `${Math.round(v)}`}
        />
      </div>
      <ChartTable
        caption={`Cycle totals for ${study.id}`}
        columns={["Part", "Cycle total (s)", "Long inspection", "Outside limits"]}
        rows={totals.map((t, i) => ({
          key: String(i),
          flagged: flagged[i],
          cells: [i + 1, t, what(i) ?? "No", flagged[i] ? "Yes" : "No"],
        }))}
      />
    </figure>
  );
}
