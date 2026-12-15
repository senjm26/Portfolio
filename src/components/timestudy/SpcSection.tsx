"use client";

import { useMemo } from "react";
import Section, { Details, Prose } from "./Section";
import ControlChart, { ChartTable } from "./ControlChart";
import { jobPerformance } from "@/lib/spc";
import { formatHMm } from "@/lib/jobTime";
import { plural } from "@/lib/plural";
import { analysis, model, type TimeStudy } from "./data";
import type { Material } from "@/lib/jobTime";

// Monitoring it with SPC: how the calculator's predictions could flag jobs worth a look.
// An extension of the internship work, not something the shop runs today.

const ratio = (v: number) => v.toFixed(2);
// "PB-TS-007" -> "007", short enough to label a point
const shortId = (id: string) => id.replace(/^.*-/, "");

export default function SpcSection({
  studies,
  onOpenStudy,
}: {
  studies: TimeStudy[] | null;
  onOpenStudy: (id: string) => void;
}) {
  return (
    <Section id="spc" title="Monitoring it with SPC">
      <Prose>
        <p>
          How I&apos;d use the calculator to catch problems on the floor going forward. This is an idea for the next
          step, not something I set up during the internship.
        </p>
      </Prose>
      {studies ? <Charts studies={studies} onOpenStudy={onOpenStudy} /> : <Loading />}
    </Section>
  );
}

function Loading() {
  return (
    <div className="h-72 animate-pulse rounded-md border border-ink/15 bg-cream-raised p-6 text-sm text-ink/60 motion-reduce:animate-none">
      Loading the time studies...
    </div>
  );
}

function Charts({ studies, onOpenStudy }: { studies: TimeStudy[]; onOpenStudy: (id: string) => void }) {
  const jobs = useMemo(() => jobPerformance(studies, model), [studies]);
  const { limits, summary } = jobs;
  const flaggedIds = jobs.points.filter((p) => p.flagged).map((p) => p.id);
  const allDelayed = summary.flagged > 0 && summary.flaggedWithDelay === summary.flagged;
  const aboveOnly = jobs.points.every((p) => !p.flagged || p.ratio > limits.ucl);

  return (
    <>
      <figure className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
        <h3 className="font-display text-2xl text-ink">Job performance chart</h3>
        <p className="mt-1 text-sm text-ink/70">
          Each point is one job, in date order: actual time including delays ÷ the calculator&apos;s prediction.
        </p>
        <p className="mt-3 font-semibold text-ink" aria-live="polite">
          {plural(summary.flagged, "job")} flagged, {allDelayed ? `all ${summary.flaggedWithDelay}` : summary.flaggedWithDelay}{" "}
          had a logged delay, {summary.falseAlarms ? plural(summary.falseAlarms, "false alarm") : "no false alarms"}.{" "}
          {plural(summary.delaysInside, "smaller delay")} stayed inside the limits.
        </p>
        <Legend />
        <div className="mt-4">
          <ControlChart
            ariaLabel={`Job performance I-MR chart for ${jobs.points.length} jobs. Center line ${ratio(limits.cl)}, upper limit ${ratio(limits.ucl)}, lower limit ${ratio(limits.lcl)}. Flagged: ${flaggedIds.join(", ")}.`}
            xLabel="Job, in date order"
            points={jobs.points.map((p) => ({
              key: p.id,
              value: p.ratio,
              flagged: p.flagged,
              label: p.flagged ? shortId(p.id) : undefined,
              tip: [
                `${p.id}: ratio ${ratio(p.ratio)}`,
                p.delaySeconds ? `Delay ${formatHMm(p.delaySeconds)} h:mm. ${p.delayNotes.join(" ")}` : "No logged delay",
              ],
              onSelect: p.flagged ? () => onOpenStudy(p.id) : undefined,
            }))}
            limits={limits}
            mr={{ values: jobs.movingRanges, uclMr: limits.uclMr }}
            format={ratio}
          />
        </div>
        <ChartTable
          caption="Job performance ratio for every job"
          columns={["Job", "Date", "Ratio", "Delay (h:mm)", "Flagged"]}
          rows={jobs.points.map((p) => ({
            key: p.id,
            flagged: p.flagged,
            cells: [
              p.flagged ? (
                <button type="button" className="text-accent underline" onClick={() => onOpenStudy(p.id)}>
                  {p.id}
                </button>
              ) : (
                p.id
              ),
              p.date,
              ratio(p.ratio),
              p.delaySeconds ? formatHMm(p.delaySeconds) : "None",
              p.flagged ? "Yes, outside the limits" : "No",
            ],
          }))}
        />
      </figure>

      <Prose>
        <p>
          For each job, divide the actual time by the predicted time. A normal job lands near 1.0. The control limits
          come from the {jobs.baselineCount} jobs with no logged delays. A job {aboveOnly ? "above the upper limit" : "outside the limits"}{" "}
          had something outside the normal process going on, and that&apos;s when someone should go look. Click a red
          point to open that study.
        </p>
        <p>
          On the demo data, {plural(summary.flagged, "job")} {summary.flagged === 1 ? "lands" : "land"}{" "}
          {aboveOnly ? "above the limit" : "outside the limits"}
          {allDelayed && `, and all ${summary.flagged} had a logged problem: a wrong drawing, a meeting, material cut to the wrong size`}.{" "}
          {summary.falseAlarms === 0 && "None of the normal jobs set it off. "}
          The {plural(summary.delaysInside, "smaller delay")} stayed inside the limits, mostly short stops on long jobs,
          so the chart catches big problems, not every lost minute.
        </p>
        <p>
          Inside a single job, the same idea works part by part. Cycle times stay tight until a part comes off at the
          wrong angle, and those are the points that jump. That chart sits under the run grid in the time study viewer.
        </p>
      </Prose>

      <ScrapByMaterial />
    </>
  );
}

// Chart 3: first-part scrap per material, straight from analysis.byMaterial
function ScrapByMaterial() {
  const rows = (Object.entries(analysis.byMaterial) as [Material, (typeof analysis.byMaterial)[Material]][]).map(
    ([material, m]) => ({ material, ...m })
  );
  const summary = rows.map((r) => `${r.material} ${r.pctJobsWithScrap.toFixed(0)}% of jobs`).join(", ");

  return (
    <Details
      title="First-part scrap by material"
      summary="Scrap only happened while dialing in the first part. Steel, with the least springback, rarely scrapped."
    >
      <figure className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
        <figcaption className="text-sm text-ink/70">
          Share of jobs that scrapped at least one piece while dialing in the first part, and the average pieces
          scrapped per job.
        </figcaption>
        <ul className="mt-4 space-y-3" aria-label={`Jobs with first-part scrap: ${summary}.`}>
          {rows.map((r) => (
            <li key={r.material} className="grid grid-cols-[5.5rem_1fr] items-center gap-3 text-sm">
              <span className="font-semibold text-ink">{r.material}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 rounded-r-[4px] bg-accent"
                    style={{ width: `${r.pctJobsWithScrap}%` }}
                    aria-hidden
                  />
                  <span className="shrink-0 tabular-nums text-ink">{r.pctJobsWithScrap.toFixed(0)}% of jobs</span>
                </div>
                <span className="block text-xs text-ink/60 tabular-nums">
                  {r.avgScrapPerJob.toFixed(2)} pieces per job on average, {plural(r.studies, "study", "studies")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </figure>
    </Details>
  );
}

export function Legend() {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink/70">
      <li className="flex items-center gap-1.5">
        <svg width="10" height="10" aria-hidden>
          <circle cx="5" cy="5" r="4" fill="#1f5fae" />
        </svg>
        Inside the limits
      </li>
      <li className="flex items-center gap-1.5">
        <svg width="12" height="11" aria-hidden>
          <path d="M6,0L12,11L0,11Z" fill="#a3221a" />
        </svg>
        Outside the limits (labeled)
      </li>
      <li className="flex items-center gap-1.5">
        <svg width="18" height="4" aria-hidden>
          <line x1="0" x2="18" y1="2" y2="2" stroke="#a3221a" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
        </svg>
        Control limits
      </li>
    </ul>
  );
}
