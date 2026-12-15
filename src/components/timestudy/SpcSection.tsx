"use client";

import { useMemo } from "react";
import Section, { Details, Prose } from "./Section";
import ControlChart, { ChartTable } from "./ControlChart";
import { jobPerformance, scrapPChart } from "@/lib/spc";
import { formatHMm } from "@/lib/jobTime";
import { plural } from "@/lib/plural";
import { model, type TimeStudy } from "./data";

// Monitoring it with SPC: how the calculator's predictions could flag jobs worth a look.
// An extension of the internship work, not something the shop runs today.

const ratio = (v: number) => v.toFixed(2);
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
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
          How I&apos;d use the calculator to catch problems on the floor going forward. This part is an idea for the
          next step, not something I set up during the internship.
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
  const scrap = useMemo(() => scrapPChart(studies), [studies]);
  const { limits, summary } = jobs;
  const flaggedIds = jobs.points.filter((p) => p.flagged).map((p) => p.id);

  return (
    <>
      <figure className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
        <h3 className="font-display text-2xl text-ink">Job performance chart</h3>
        <p className="mt-1 text-sm text-ink/70">
          Each point is one job, in date order: actual time including delays ÷ the calculator&apos;s prediction.
        </p>
        <p className="mt-3 font-semibold text-ink" aria-live="polite">
          {plural(summary.flagged, "job")} flagged, {summary.flaggedWithDelay} had a logged delay,{" "}
          {plural(summary.falseAlarms, "false alarm")}. {plural(summary.delaysInside, "smaller delay")} stayed inside
          the limits.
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
          A normal job lands near 1.0, meaning it took about as long as the calculator said. A point above the upper
          limit means something outside the normal process happened, and that&apos;s when someone should go look. The
          limits come from the {jobs.baselineCount} jobs with no logged delays, so they show how much normal jobs vary
          on their own. Click a red point to open that study.
        </p>
        <p>
          The limitation: a short delay on a long job barely moves the ratio, so it can stay inside the limits.
        </p>
        <p>
          The same chart works inside a single job. Under the run grid in the time study viewer, each part&apos;s cycle
          time is plotted against limits from that job, which picks out a part that took much longer than the rest.
        </p>
      </Prose>

      <Details
        title="Scrap rate p-chart"
        summary={`Across all jobs, ${pct(scrap.pBar)} of parts run were scrapped. Small jobs get wider limits because a single scrapped part is a bigger share.`}
      >
        <div className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
          <p className="text-sm text-ink/70">
            Share of parts scrapped per job. Limits are p̄ ± 3 standard errors for that job&apos;s size, never below 0.
          </p>
          <Legend />
          <div className="mt-4">
            <ControlChart
              ariaLabel={`Scrap p-chart. Average ${pct(scrap.pBar)}. Above the upper limit: ${scrap.points.filter((p) => p.flagged).map((p) => p.id).join(", ") || "none"}.`}
              xLabel="Job, in date order"
              points={scrap.points.map((p) => ({
                key: p.id,
                value: p.p,
                flagged: p.flagged,
                label: p.flagged ? shortId(p.id) : undefined,
                tip: [`${p.id}: ${pct(p.p)} scrapped`, `${plural(p.scrapped, "part")} of ${p.n} run. Upper limit ${pct(p.ucl)}`],
                onSelect: p.flagged ? () => onOpenStudy(p.id) : undefined,
              }))}
              limits={{ cl: scrap.pBar, ucl: scrap.points.map((p) => p.ucl), lcl: scrap.points.map((p) => p.lcl) }}
              format={pct}
            />
          </div>
          <ChartTable
            caption="Scrap share for every job"
            columns={["Job", "Scrapped", "Run", "Share", "Upper limit"]}
            rows={scrap.points.map((p) => ({
              key: p.id,
              flagged: p.flagged,
              cells: [p.id, p.scrapped, p.n, pct(p.p), pct(p.ucl)],
            }))}
          />
        </div>
      </Details>
    </>
  );
}

export function Legend({ hollow }: { hollow?: boolean }) {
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
      {hollow && (
        <li className="flex items-center gap-1.5">
          <svg width="10" height="10" aria-hidden>
            <circle cx="5" cy="5" r="3.5" fill="none" stroke="#1f5fae" strokeWidth="2" />
          </svg>
          Scrapped part
        </li>
      )}
      <li className="flex items-center gap-1.5">
        <svg width="18" height="4" aria-hidden>
          <line x1="0" x2="18" y1="2" y2="2" stroke="#a3221a" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
        </svg>
        Control limits
      </li>
    </ul>
  );
}
