"use client";

import { cycleTotals, formatHMm, formatMmSs, isLongInspection, stepAverages } from "@/lib/jobTime";
import { plural } from "@/lib/plural";
import { formatThickness, meta, type StepTime, type TimeStudy } from "./data";
import WithinJobChart from "./WithinJobChart";

// A press brake time study laid out like the sheet on the clipboard: header block,
// setup, one column per part run, cleanup, and the delays kept off the standard.

const num = "font-mono tabular-nums";
const figures = "tabular-nums";
const th = "px-3 py-2 text-left text-xs font-semibold text-ink/60 bg-cream border-b border-ink/15";
const td = "px-3 py-2 border-b border-ink/10";

const studyLabel = (s: TimeStudy) =>
  `${s.id}: ${s.partNumber}, ${s.material} ${formatThickness(s.thicknessIn)} in, ${plural(s.bendsPerPart, "bend")}, qty ${s.quantity}`;

// "Run (after part 5)" -> 5
const delayedAfterPart = (step: string) => {
  const match = step.match(/after part (\d+)/);
  return match ? Number(match[1]) : null;
};

// Splits the run steps into get material, one group per bend, then inspect and bin
function groupRunSteps(steps: string[]) {
  const groups: { bend: number | null; rows: { label: string; index: number }[] }[] = [];
  steps.forEach((step, index) => {
    const match = step.match(/^(.*) \(bend (\d+)\)$/);
    const bend = match ? Number(match[2]) : null;
    const label = match ? match[1] : step;
    const last = groups[groups.length - 1];
    if (last && bend !== null && last.bend === bend) last.rows.push({ label, index });
    else groups.push({ bend, rows: [{ label, index }] });
  });
  return groups;
}

export default function TimeStudySheet({
  studies,
  study,
  onSelect,
  machine,
  onMachine,
}: {
  studies: TimeStudy[];
  study: TimeStudy;
  onSelect: (id: string) => void;
  machine: string;
  onMachine: (machine: string) => void;
}) {
  const shown = machine ? studies.filter((s) => s.machine === machine) : studies;
  const header: [string, string][] = [
    ["Work order", study.workOrder],
    ["Part number", study.partNumber],
    ["Machine", study.machine],
    ["Operator", study.operator],
    ["Date", study.date],
    ["Material", study.material],
    ["Thickness", `${formatThickness(study.thicknessIn)} in`],
    ["Bends per part", String(study.bendsPerPart)],
    ["Quantity", String(study.quantity)],
    ["Scrapped during first part", plural(study.partsScrapped, "piece")],
  ];

  const delayedSetupSteps = new Set(study.delays.map((d) => d.step));
  const delayedParts = new Set(study.delays.map((d) => delayedAfterPart(d.step)).filter((n) => n !== null));

  const select = `mt-2 w-full max-w-full rounded-md border border-ink/20 bg-cream-raised px-3 py-2.5 text-sm text-ink ${figures} focus:outline-none focus:ring-2 focus:ring-accent`;

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="md:w-72">
          <label htmlFor="machine-filter" className="block text-sm font-semibold text-ink">
            Machine
          </label>
          <select id="machine-filter" value={machine} onChange={(e) => onMachine(e.target.value)} className={select}>
            <option value="">All press brakes ({studies.length} studies)</option>
            {meta.machines.map((m) => (
              <option key={m} value={m}>
                {m} ({studies.filter((s) => s.machine === m).length})
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-0">
          <label htmlFor="study-select" className="block text-sm font-semibold text-ink">
            Time study
          </label>
          <select id="study-select" value={study.id} onChange={(e) => onSelect(e.target.value)} className={select}>
            {shown.map((s) => (
              <option key={s.id} value={s.id}>
                {studyLabel(s)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* The sheet, held in a clipboard clamp cut from the hero's metal */}
      <article className="mt-6 rounded-md border border-ink/15 bg-cream-raised shadow-[0_18px_40px_-24px_rgba(21,23,26,0.45)] overflow-hidden">
        <div className="metal-tile flex items-center justify-between gap-4 px-5 py-3 text-off-white">
          <h3 className="font-display text-xl tracking-wide">Press brake time study</h3>
          <span className={`${num} text-sm text-off-white/80`}>{study.id}</span>
        </div>

        <div className="p-4 md:p-6 space-y-8">
          <dl className="grid grid-cols-2 md:grid-cols-5 gap-px bg-ink/15 border border-ink/15 rounded-sm overflow-hidden">
            {header.map(([label, value]) => (
              <div key={label} className="bg-cream-raised px-3 py-2">
                <dt className="text-xs text-ink/55">{label}</dt>
                <dd className={`mt-0.5 text-sm font-medium text-ink ${figures}`}>{value}</dd>
              </div>
            ))}
          </dl>

          <StepTable
            title="Setup"
            rows={study.setup}
            total={study.totals.setupSeconds}
            flagged={delayedSetupSteps}
            tags={study.partsScrapped > 0 ? { [FIRST_PART_STEP]: `${plural(study.partsScrapped, "piece")} scrapped` } : undefined}
          />

          {/* Run grid: one column per part, scrolls sideways on long runs */}
          <div>
            <h4 className="font-display text-lg text-ink">Run</h4>
            <p className="text-sm text-ink/60">
              Seconds per step for every part. Each bend&apos;s align and ram stroke are grouped.
            </p>
            <RunGrid study={study} delayedParts={delayedParts} />
            {delayedParts.size > 0 && (
              <p className="mt-2 flex items-center gap-2 text-xs text-ink/60">
                <span className="inline-block h-3 w-0.5 bg-laser" aria-hidden />
                The job stopped after {delayedParts.size === 1 ? "part" : "parts"} {[...delayedParts].join(", ")}. See unusual occurrences below.
              </p>
            )}
            <RunKey study={study} />
            <WithinJobChart study={study} />
          </div>

          <StepTable title="Cleanup" rows={study.cleanup} total={study.totals.cleanupSeconds} />

          <div className="grid gap-4 md:grid-cols-2">
            <Occurrences study={study} />
            <Observations study={study} />
          </div>

          <Totals study={study} />
        </div>
      </article>
    </div>
  );
}

function StepTable({
  title,
  rows,
  total,
  flagged,
  tags,
}: {
  title: string;
  rows: StepTime[];
  total: number;
  flagged?: Set<string>;
  tags?: Record<string, string>;
}) {
  return (
    <div>
      <h4 className="font-display text-lg text-ink">{title}</h4>
      <div className="mt-2 border border-ink/15 rounded-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className={`${th} w-12`}>#</th>
              <th className={th}>Step</th>
              <th className={`${th} text-right w-24`}>Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.step} className="even:bg-cream/60">
                <td className={`${td} ${num} text-ink/50`}>{i + 1}</td>
                <td className={`${td} text-ink`}>
                  {row.step}
                  {flagged?.has(row.step) && <DelayFlag />}
                  {tags?.[row.step] && (
                    <span className="ml-2 inline-block rounded-sm bg-ink/10 px-1.5 py-0.5 text-[11px] font-semibold text-ink/75 align-middle">
                      {tags[row.step]}
                    </span>
                  )}
                </td>
                <td className={`${td} ${num} text-right text-ink`}>{formatMmSs(row.seconds)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-cream">
              <td className="px-3 py-2" />
              <td className="px-3 py-2 font-semibold text-ink">{title} total</td>
              <td className={`px-3 py-2 ${num} text-right font-semibold text-ink`}>{formatMmSs(total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

// The setup step where the operator dials in the program; the only place scrap happened
const FIRST_PART_STEP = meta.setupSteps.find((s) => s.startsWith("Make first part")) ?? "";

function DelayFlag() {
  return (
    <span className="ml-2 inline-block rounded-sm bg-laser/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#b0480c] align-middle">
      Delay noted
    </span>
  );
}

function RunGrid({ study, delayedParts }: { study: TimeStudy; delayedParts: Set<number> }) {
  const { steps, cycles } = study.run;
  const inspectRow = steps.indexOf("Inspect part");
  const inspections = inspectRow >= 0 ? cycles.map((c) => c[inspectRow]) : [];
  const averages = stepAverages(cycles);
  const totals = cycleTotals(cycles);
  const groups = groupRunSteps(steps);
  const sticky = "sticky left-0 z-10";
  // On phones only the step column stays pinned, so several parts fit beside it
  const avgCell = "md:sticky md:right-0 md:z-10 border-l border-ink/20";

  return (
    <div className="mt-2 border border-ink/15 rounded-sm overflow-x-auto" tabIndex={0} aria-label="Run times per part">
      <table className="w-full min-w-max text-sm border-separate border-spacing-0">
        <thead>
          <tr>
            <th className={`${th} ${sticky} min-w-32 md:min-w-44 border-r border-ink/15`}>Step</th>
            {cycles.map((_, i) => (
              <th
                key={i}
                className={`${th} text-right ${num} min-w-16 ${
                  delayedParts.has(i + 1) ? "border-r-2 border-r-laser" : ""
                }`}
              >
                Part {i + 1}
              </th>
            ))}
            <th className={`${th} ${avgCell} text-right min-w-20 text-ink`}>Avg</th>
          </tr>
        </thead>

        {groups.map((group, g) => {
          const shaded = group.bend !== null && group.bend % 2 === 1;
          const rowBg = shaded ? "bg-accent/[0.06]" : "bg-cream-raised";
          // Sticky cells need an opaque background so scrolled cells don't show through
          const stickyBg = shaded ? "bg-[#ecf0f6]" : "bg-cream-raised";
          return (
            <tbody key={g}>
              {group.rows.map((row, r) => (
                // Rows inside a bend share a faint rule; a heavier rule closes each group
                <tr
                  key={row.index}
                  className={`${rowBg} ${r < group.rows.length - 1 ? "[&>td]:border-b-ink/5" : "[&>td]:border-b-ink/25"}`}
                >
                  <td
                    className={`${td} ${sticky} ${stickyBg} border-r border-r-ink/15 ${
                      group.bend !== null ? "border-l-4 border-l-accent/50" : "border-l-4 border-l-transparent"
                    }`}
                  >
                    <span className="text-ink">{row.label}</span>
                    {group.bend !== null && r === 0 && (
                      <span className={`ml-2 text-xs text-accent ${num}`}>bend {group.bend}</span>
                    )}
                  </td>
                  {cycles.map((cycle, i) => {
                    const long = row.index === inspectRow && isLongInspection(cycle[row.index], inspections);
                    return (
                      <td
                        key={i}
                        className={`${td} ${num} text-right ${
                          long ? "bg-[#fde68a] font-semibold text-ink" : "text-ink/85"
                        } ${delayedParts.has(i + 1) ? "border-r-2 border-r-laser" : ""}`}
                        title={long ? "Angle fixed at inspection" : undefined}
                      >
                        {cycle[row.index]}
                      </td>
                    );
                  })}
                  <td className={`${td} ${avgCell} ${stickyBg} ${num} text-right font-semibold text-ink`}>
                    {averages[row.index].toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          );
        })}

        <tfoot>
          <tr>
            <td className={`px-3 py-2 ${sticky} bg-cream border-r border-ink/15 border-l-4 border-l-transparent font-semibold text-ink`}>
              Cycle total
            </td>
            {totals.map((t, i) => (
              <td key={i} className={`px-3 py-2 bg-cream ${num} text-right font-semibold text-ink ${delayedParts.has(i + 1) ? "border-r-2 border-r-laser" : ""}`}>
                {formatMmSs(t)}
              </td>
            ))}
            <td className={`px-3 py-2 ${avgCell} bg-cream ${num} text-right font-semibold text-ink`}>
              {formatMmSs(study.totals.runSeconds / cycles.length)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function Occurrences({ study }: { study: TimeStudy }) {
  return (
    <div className="rounded-sm border-2 border-dashed border-laser/60 bg-laser/[0.05] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-lg text-ink">Unusual occurrences</h4>
        <span className="text-xs font-semibold text-[#b0480c]">Excluded from standard time</span>
      </div>
      {study.delays.length === 0 ? (
        <p className="mt-2 text-sm text-ink/65">None recorded. The job ran without interruptions.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {study.delays.map((d) => {
            const part = delayedAfterPart(d.step);
            return (
              <li key={d.step} className="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
                <span className={`${num} font-semibold text-ink`}>{formatMmSs(d.seconds)} lost</span>
                <span className="text-ink">
                  {part !== null ? `During the run, after part ${part}` : d.step}
                </span>
                <span />
                <span className="text-ink/65">{d.note}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Totals({ study }: { study: TimeStudy }) {
  const t = study.totals;
  const cells: { label: string; value: string; detail?: string }[] = [
    { label: "Setup", value: formatMmSs(t.setupSeconds) },
    { label: "Run", value: formatMmSs(t.runSeconds), detail: `${plural(study.run.cycles.length, "part")} run` },
    { label: "Per part", value: formatMmSs(t.secondsPerPart), detail: `run ÷ ${study.quantity}` },
    { label: "Pieces scrapped", value: String(study.partsScrapped), detail: "during setup" },
    { label: "Cleanup", value: formatMmSs(t.cleanupSeconds) },
    { label: "Delays (excluded)", value: t.delaySeconds ? formatMmSs(t.delaySeconds) : "None" },
  ];

  return (
    <div>
      <h4 className="font-display text-lg text-ink">Totals</h4>
      <dl className="mt-2 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-px bg-ink/15 border border-ink/15 rounded-sm overflow-hidden">
        {cells.map((c) => (
          <div key={c.label} className="bg-cream-raised px-3 py-3">
            <dt className="text-xs text-ink/55">{c.label}</dt>
            <dd className={`mt-1 text-lg text-ink ${num}`}>{c.value}</dd>
            {c.detail && <dd className="text-xs text-ink/50">{c.detail}</dd>}
          </div>
        ))}
        <div className="col-span-2 lg:col-span-1 bg-accent px-3 py-3 text-white">
          <dt className="text-xs text-white/80">Standard time</dt>
          <dd className={`mt-1 text-lg font-semibold ${num}`}>{formatMmSs(t.standardSeconds)}</dd>
          <dd className="text-xs text-white/75">{formatHMm(t.standardSeconds)} h:mm</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-ink/55">Times in minutes:seconds. Standard time is setup + run + cleanup. Scrap happened while dialing in the first part, so its time is in setup.</p>
    </div>
  );
}

// Explains the per part figure and the highlighted inspections, when the study has them
function RunKey({ study }: { study: TimeStudy }) {
  const { steps, cycles } = study.run;
  const inspectRow = steps.indexOf("Inspect part");
  const inspections = inspectRow >= 0 ? cycles.map((c) => c[inspectRow]) : [];
  const longCount = inspections.filter((v) => isLongInspection(v, inspections)).length;

  return (
    <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink/65">
      <span className={figures}>
        {plural(cycles.length, "part")} run. Per part = run time ÷ {cycles.length} = {formatMmSs(study.totals.secondsPerPart)}.
      </span>
      {longCount > 0 && (
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-[2px] bg-[#fde68a]" aria-hidden />
          Inspection over 2× this study&apos;s median: an angle fixed at inspection, either an over-bent part hammered out
          or an under-bent part re-hit in the press
        </span>
      )}
    </div>
  );
}

function Observations({ study }: { study: TimeStudy }) {
  return (
    <div className="rounded-sm border border-ink/15 bg-cream p-4">
      <h4 className="font-display text-lg text-ink">Observations</h4>
      {study.observations.length === 0 ? (
        <p className="mt-2 text-sm text-ink/65">Nothing noted beyond the times.</p>
      ) : (
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink/80">
          {study.observations.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
