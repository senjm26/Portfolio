import Section, { Details, Prose, Split } from "./Section";
import { AgentsBody, MaterialBody } from "./StorySections";
import { modelTerms, predictJobTime, type JobInputs, type Material } from "@/lib/jobTime";
import { analysis, meta, model, twoPlaces, type StepStat } from "./data";

// "How the calculator works", including the two AI agents and why material matters.
// Page copy throughout, with every number read from the JSON.

const num = "font-mono tabular-nums";
const CONSISTENT = "#1f5fae";
const VARIABLE = "#e0661f";
const th = "px-3 py-2 text-left text-xs font-semibold text-ink/60 bg-cream border-b border-ink/15";

const group = (v: number, digits: number) =>
  v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
// Material offsets read as adjustments: +191, −118
const signed = (v: number, digits: number) => `${v < 0 ? "−" : "+"}${group(Math.abs(v), digits)}`;
const minutes = (s: number) => (s / 60).toFixed(1);

function Sub({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pt-6">
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      <div className="mt-3 space-y-4">{children}</div>
    </div>
  );
}

export default function HowItWorks() {
  const firstPart = analysis.stepStats.setup["Make first part (read drawing, write/adjust program, trial bends)"];
  // Share of all jobs that scrapped a piece while dialing in, as "about 3 in 10"
  const byMaterial = Object.values(analysis.byMaterial);
  const jobsWithScrap =
    byMaterial.reduce((a, m) => a + (m.pctJobsWithScrap / 100) * m.studies, 0) / byMaterial.reduce((a, m) => a + m.studies, 0);
  const qc = analysis.stepStats.setup["First part inspection (QC)"];
  const ex = model.workedExample;

  return (
    <Section id="how-it-works" title="How the calculator works">
      <Split>
        <Prose>
          <p>
            A job&apos;s time isn&apos;t just quantity × time per part. Setup happens once whether you make 2 parts or
            50, so the calculator predicts each piece on its own:
          </p>
        </Prose>
        <p className="rounded-md border-l-4 border-accent bg-accent/[0.06] px-5 py-4 font-display text-xl md:text-2xl tracking-tight text-ink">
          Total time = setup + (quantity × time per part) + cleanup
        </p>
      </Split>

      <Sub title="The two AI agents">
        <AgentsBody />
      </Sub>

      <Sub title="The inputs">
        <Split>
          <Prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-ink">Bends:</strong> each bend adds an align and a ram stroke to every part, plus
                more trial and error on the first one. Bends had the strongest link to time.
              </li>
              <li>
                <strong className="text-ink">Thickness:</strong> thicker parts are heavier, need a bigger die with a
                longer stroke, and take longer to hammer out when they&apos;re over-bent.
              </li>
              <li>
                <strong className="text-ink">Material:</strong> {model.baselineMaterial.toLowerCase()} is the baseline.
                Copper and steel each get their own adjustment.
              </li>
            </ul>
          </Prose>
          <p className="max-w-[70ch] rounded-md border border-ink/15 bg-cream-raised px-5 py-4">
            I also tested bends × thickness to see whether each bend costs extra on thick material. That weight came
            out smaller than its own error, so I dropped it.
          </p>
        </Split>
      </Sub>

      <Sub
        title={`Example: ${ex.material.toLowerCase()}, ${+ex.thicknessIn.toFixed(3)}″ thick, ${ex.bends} bends, ${ex.quantity} parts`}
      >
        <WorkedExample />
      </Sub>

      <Sub title="How accurate it is">
        <Prose>
          <p>
            On total job time the calculator is off by about {Math.round(analysis.meanTotalErrorPct)}% on average, and{" "}
            {Math.round(analysis.within10Pct)}% of studies come within 10%. Time per part fits well (R² ={" "}
            {twoPlaces(model.secondsPerPart.r2)}). Setup is harder (R² = {twoPlaces(model.setupSeconds.r2)}) because
            much of it depends on things the calculator doesn&apos;t ask about, like hunting for tooling, scrapping a
            piece or two while dialing in, or a tight-tolerance part. Part size isn&apos;t an input either, and a big
            copper part takes longer than a small one. Adding size and a tolerance class would be the next step.
          </p>
        </Prose>
      </Sub>

      <Details
        title="Which steps actually change"
        summary={`Most steps take about the same time on every job. A few drive the differences, and a ${Math.round(qc.std)} s spread makes QC inspection one of them.`}
      >
        <Split>
          <Prose>
            <p>
              Get work order, start job, adjust light curtain, adjust back gauge and cleanup barely move, so they go
              into the formula as a fixed amount.
            </p>
          </Prose>
          <Prose>
            <p>These are the steps that change:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Installing the punch and die, mostly when the right tooling wasn&apos;t at the rack</li>
              <li>
                Making the first part, from about {Math.round(firstPart.min / 60)} to {Math.round(firstPart.max / 60)}{" "}
                minutes. This is where the operator dials in the program, and it&apos;s the only place scrap happened.
                On about {Math.round(jobsWithScrap * 10)} in 10 jobs, 1 or 2 pieces came out of tolerance and
                couldn&apos;t be saved. Once the first part was right, every part after it was good.
              </li>
              <li>Both first-part inspections, especially on tight-tolerance parts that needed a height gauge</li>
              <li>
                Inspecting each part during the run. A good part only needs a quick check with a template or angle
                finder, which takes a few seconds. An over-bent part has to be hammered out, which takes a while on
                thick material. An under-bent part goes back in the press for another hit. Every other run step stays
                steady from part to part.
              </li>
            </ul>
          </Prose>
        </Split>
        <VariabilityChart />
      </Details>

      <Details
        title="Why material matters"
        summary="Copper took the longest, aluminum springs back the most, and steel needs the most bending force."
      >
        <MaterialBody />
      </Details>

      <Details
        title="Fitting the weights"
        summary={`I used least squares regression on all ${meta.studyCount} studies to find how much each input adds.`}
      >
        <Split>
          <Prose>
            <p>
              Least squares picks the weights that make predicted times as close as possible to the measured ones by
              keeping the sum of (actual − predicted)² as small as possible. Setup and time per part are each fitted on
              their own. Scrap only happened while dialing in the first part, so its time is already part of setup.
            </p>
          </Prose>
          <WeightsTable />
        </Split>
      </Details>

      <Sub title="How the company uses it">
        <Prose>
          <p>
            Planners use it to estimate time when routing jobs and assigning them to machines, and to build cost
            estimates for quotes. The estimates are more accurate than the old ones, so the company is less likely to
            lose money on a job or overcharge a customer.
          </p>
          <p>
            It also gives a baseline for what should be happening on the floor. If a job comes back much slower than
            predicted, something else is causing the delay, and that&apos;s worth going out to look at.
          </p>
        </Prose>
      </Sub>
    </Section>
  );
}

// The cv that decides each step's label: across jobs for setup and cleanup, part to
// part within a job for run steps
const plottedCv = (stat: StepStat) => stat.cvWithinJob ?? stat.cv ?? 0;

const chartPhases = [
  { key: "setup", label: "Setup, across jobs" },
  { key: "run", label: "Run, part to part within a job" },
  { key: "cleanup", label: "Cleanup, across jobs" },
] as const;

function VariabilityChart() {
  const all = chartPhases.flatMap((p) => Object.values(analysis.stepStats[p.key]));
  const maxCv = Math.ceil(Math.max(...all.map(plottedCv)) * 10) / 10;
  const ticks = Array.from({ length: Math.round(maxCv / 0.2) + 1 }, (_, i) => +(i * 0.2).toFixed(1)).filter((t) => t <= maxCv);

  return (
    <figure className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
      <figcaption className="text-sm font-semibold text-ink">How much each step varies, all {meta.studyCount} studies</figcaption>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/75">
        <LegendSwatch color={CONSISTENT} label="Consistent" />
        <LegendSwatch color={VARIABLE} label="Variable" />
      </div>
      <p className="mt-2 max-w-[70ch] text-xs text-ink/55">{analysis.stepStatsNote}</p>
      <p className="mt-1 max-w-[70ch] text-xs text-ink/55">
        A ± label marks a step that counts as variable for its spread in seconds, even though its cv is low.
      </p>

      <div className="mt-6 space-y-6">
        {chartPhases.map((phase) => (
          <div key={phase.key}>
            <p className="text-xs font-semibold text-ink/60">{phase.label}</p>
            <ul className="mt-2 space-y-1.5">
              {Object.entries(analysis.stepStats[phase.key]).map(([step, stat]) => (
                <CvBar key={step} step={step} stat={stat} max={maxCv} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-3 grid md:grid-cols-[minmax(0,18rem)_1fr] gap-x-4">
        <span className="hidden md:block" />
        <div className="relative h-5 mr-10 text-[11px] text-ink/50">
          {ticks.map((t) => (
            <span key={t} className={`absolute ${num} -translate-x-1/2`} style={{ left: `${(t / maxCv) * 100}%` }}>
              {t.toFixed(1)}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-ink/55 md:pl-[19rem]">Coefficient of variation (standard deviation ÷ mean)</p>
    </figure>
  );
}

// Setup and cleanup steps count as variable on cv or on a large spread in seconds. The
// thresholds are read from the dataset's own note ("variable if cv > 0.3 or std > 30 s").
const [CV_LIMIT, STD_LIMIT] = (() => {
  const m = analysis.stepStatsNote.match(/cv > ([\d.]+) or std > ([\d.]+) s/);
  return m ? [Number(m[1]), Number(m[2])] : [Infinity, Infinity];
})();

// A step labeled variable for its spread, not its cv (QC inspection: cv 0.10 but ±54 s)
const variableBySpread = (stat: StepStat) =>
  stat.behavior === "variable" && stat.cv !== undefined && stat.cv <= CV_LIMIT && stat.std > STD_LIMIT;

function CvBar({ step, stat, max }: { step: string; stat: StepStat; max: number }) {
  const cv = plottedCv(stat);
  const color = stat.behavior === "variable" ? VARIABLE : CONSISTENT;
  const bySpread = variableBySpread(stat);
  const across = stat.cvAcrossJobs !== undefined ? `, cv across jobs ${stat.cvAcrossJobs.toFixed(2)}` : "";
  const why = bySpread ? ` because it varies by about ±${Math.round(stat.std)} s, over ${STD_LIMIT} s` : "";
  const summary = `${step}: cv ${cv.toFixed(2)}${across}, mean ${stat.mean} s, standard deviation ${stat.std} s, range ${stat.min} to ${stat.max} s, ${stat.behavior}${why}`;
  return (
    <li className="grid md:grid-cols-[minmax(0,18rem)_1fr] gap-x-4 gap-y-1 items-center" title={summary}>
      <span className="text-sm text-ink leading-tight">
        {step}
        <span className={`block text-xs text-ink/50 ${num}`}>
          mean {stat.mean} s, sd {stat.std} s
        </span>
      </span>
      {/* Value sits just past the bar's tip */}
      <span className="relative h-4 mr-10">
        <span
          className="absolute inset-y-0 left-0 rounded-r-[4px]"
          style={{ width: `${(cv / max) * 100}%`, backgroundColor: color }}
          aria-hidden
        />
        <span
          className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2 text-xs text-ink/70 ${num}`}
          style={{ left: `${(cv / max) * 100}%` }}
          aria-hidden
        >
          {cv.toFixed(2)}
          {bySpread && <span className="ml-1.5 whitespace-nowrap font-semibold text-[#b0480c]">±{Math.round(stat.std)} s</span>}
        </span>
        <span className="sr-only">{summary}</span>
      </span>
    </li>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="inline-block h-3 w-3 rounded-[2px]" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  );
}

function WeightsTable() {
  const rows = [
    { key: "intercept", label: "Fixed time" },
    { key: "bends", label: "Each bend" },
    { key: "thicknessIn", label: "Thickness (per inch)" },
    { key: "material:Copper", label: "Copper vs aluminum" },
    { key: "material:Steel", label: "Steel vs aluminum" },
  ];
  // Setup weights read in whole seconds, per-part weights to a tenth
  const cell = (fit: typeof model.setupSeconds, key: string, digits: number) => {
    const v = fit.coefficients[key];
    return (
      <>
        <span className="text-ink">{key.startsWith("material:") ? signed(v, digits) : group(v, digits)}</span>
        <span className="block sm:inline text-ink/50"> ± {group(fit.standardErrors[key], digits)}</span>
      </>
    );
  };

  return (
    <div>
      <div className="rounded-md border border-ink/15 bg-cream-raised overflow-hidden">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr>
              <th className={th}>Input</th>
              <th className={`${th} text-right`}>Setup (s)</th>
              <th className={`${th} text-right`}>Per part (s)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-ink/10 last:border-b-0">
                <td className="px-2 sm:px-3 py-2.5 text-ink align-top">{row.label}</td>
                <td className={`px-2 sm:px-3 py-2.5 text-right align-top whitespace-nowrap ${num}`}>{cell(model.setupSeconds, row.key, 0)}</td>
                <td className={`px-2 sm:px-3 py-2.5 text-right align-top whitespace-nowrap ${num}`}>{cell(model.secondsPerPart, row.key, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-ink/70">The ± numbers are standard errors.</p>
    </div>
  );
}

// e.g. 1,001 + 115×3 + 549×0.25 + 191
function equation(terms: ReturnType<typeof modelTerms>, inputs: JobInputs, digits: number) {
  return terms
    .map((t, i) => {
      const c = group(Math.abs(t.coefficient), digits);
      const body =
        t.feature === "bends" ? `${c}×${inputs.bends}` : t.feature === "thicknessIn" ? `${c}×${+inputs.thicknessIn.toFixed(3)}` : c;
      if (i === 0) return body;
      return `${t.coefficient < 0 ? "−" : "+"} ${body}`;
    })
    .join(" ");
}

function WorkedExample() {
  const ex = model.workedExample;
  const inputs: JobInputs = { material: ex.material, thicknessIn: ex.thicknessIn, bends: ex.bends, quantity: ex.quantity };
  const p = predictJobTime(model, inputs);
  const perPart = +p.secondsPerPart.toFixed(1);
  const run = ex.quantity * perPart;
  const totalMin = Math.round(p.totalSeconds / 60);

  // The same part in the other materials
  const others = meta.materials
    .filter((m) => m !== ex.material)
    .map((m) => ({ m, min: Math.round(predictJobTime(model, { ...inputs, material: m as Material }).totalSeconds / 60) }));
  const lo = Math.min(...others.map((o) => o.min));
  const hi = Math.max(...others.map((o) => o.min));
  const othersText = `about ${lo === hi ? lo : `${lo} to ${hi}`} min in ${others.map((o) => o.m.toLowerCase()).join(" or ")}`;

  const lines = [
    { label: "Setup", text: `${equation(modelTerms(model.setupSeconds, inputs), inputs, 0)} = ${group(p.setupSeconds, 0)} s (${minutes(p.setupSeconds)} min)` },
    { label: "Per part", text: `${equation(modelTerms(model.secondsPerPart, inputs), inputs, 1)} = ${perPart} s` },
    { label: "Run", text: `${ex.quantity} × ${perPart} = ${group(run, 0)} s (${minutes(run)} min)` },
    { label: "Cleanup", text: `${group(p.cleanupSeconds, 0)} s (${minutes(p.cleanupSeconds)} min)` },
  ];

  return (
    <div className="rounded-md border border-ink/15 bg-cream-raised p-4 md:p-6">
      <dl className={`space-y-3 text-sm ${num}`}>
        {lines.map((l) => (
          <div key={l.label} className="grid gap-1 sm:grid-cols-[6rem_1fr] border-b border-ink/10 pb-3">
            <dt className="font-sans font-semibold text-ink">{l.label}</dt>
            <dd className="text-ink/80 break-words">{l.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-ink/80">
        <strong className="text-accent">Total ≈ {totalMin} min.</strong> The same part takes {othersText}.
      </p>
    </div>
  );
}
