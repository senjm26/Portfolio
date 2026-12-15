"use client";

import { useState } from "react";
import {
  BENDS_MAX,
  BENDS_MIN,
  MATERIALS,
  THICKNESS_MAX,
  THICKNESS_MIN,
  bendingTonsPerFoot,
  formatHMm,
  formatMmSs,
  machineTonnage,
  machinesForBend,
  percentDifference,
  predictJobTime,
  validateInputs,
  type JobInputs,
  type Material,
} from "@/lib/jobTime";
import { analysis, formatThickness, meta, model, twoPlaces, type TimeStudy } from "./data";

// Bend length the machine check assumes
const BEND_LENGTH_FT = 4;

const num = "font-mono tabular-nums";
const input =
  "mt-2 w-full rounded-md border bg-cream-raised px-3 py-2.5 text-ink font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-accent";

type RawInputs = Record<keyof JobInputs, string>;

const fromStudy = (s: TimeStudy): RawInputs => ({
  material: s.material,
  thicknessIn: formatThickness(s.thicknessIn),
  bends: String(s.bendsPerPart),
  quantity: String(s.quantity),
});

export default function JobTimeCalculator({
  study,
  studyId,
  getStudy,
}: {
  study: TimeStudy | null;
  studyId: string;
  // Resolves the viewer's study, loading the studies first if they haven't arrived
  getStudy: () => Promise<TimeStudy | undefined>;
}) {
  const [raw, setRaw] = useState<RawInputs>({ material: "Steel", thicknessIn: "0.125", bends: "3", quantity: "10" });
  const [checkedId, setCheckedId] = useState<string | null>(null);

  const set = (field: keyof JobInputs, value: string) => setRaw((r) => ({ ...r, [field]: value }));
  const result = validateInputs(raw);
  const errors = result.ok ? {} : result.errors;
  const prediction = result.ok ? predictJobTime(model, result.inputs) : null;

  // The comparison holds only while the inputs still describe the checked study
  const comparing =
    study !== null &&
    checkedId === study.id &&
    result.ok &&
    result.inputs.material === study.material &&
    result.inputs.thicknessIn === study.thicknessIn &&
    result.inputs.bends === study.bendsPerPart &&
    result.inputs.quantity === study.quantity;

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      {/* Inputs */}
      <form
        className="rounded-md border border-ink/15 bg-cream-raised p-5 md:p-6 space-y-6"
        onSubmit={(e) => e.preventDefault()}
        noValidate
      >
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Material</legend>
          <div className="mt-2 grid grid-cols-3 gap-px rounded-md border border-ink/20 bg-ink/20 overflow-hidden">
            {MATERIALS.map((m) => (
              <label
                key={m}
                className={`cursor-pointer px-2 py-2.5 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-accent ${
                  raw.material === m ? "bg-accent text-white font-semibold" : "bg-cream-raised text-ink hover:bg-cream"
                }`}
              >
                <input
                  type="radio"
                  name="material"
                  value={m}
                  checked={raw.material === m}
                  onChange={() => set("material", m)}
                  className="sr-only"
                />
                {m}
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          id="thickness"
          label="Thickness (in)"
          hint={`${THICKNESS_MIN.toFixed(3)} to ${THICKNESS_MAX.toFixed(3)} in`}
          error={errors.thicknessIn}
        >
          <input
            id="thickness"
            inputMode="decimal"
            value={raw.thicknessIn}
            onChange={(e) => set("thicknessIn", e.target.value)}
            aria-invalid={!!errors.thicknessIn}
            aria-describedby="thickness-hint thickness-error"
            className={`${input} ${errors.thicknessIn ? "border-[#b0480c]" : "border-ink/20"}`}
          />
          <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Common thicknesses">
            {meta.thicknessesIn.map((t) => {
              const active = Number(raw.thicknessIn) === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => set("thicknessIn", String(t))}
                  aria-pressed={active}
                  className={`rounded-sm border px-2 py-1 text-xs ${num} transition-colors ${
                    active ? "border-accent bg-accent text-white" : "border-ink/20 text-ink/75 hover:border-accent hover:text-accent"
                  }`}
                >
                  {formatThickness(t)}
                </button>
              );
            })}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field id="bends" label="Bends per part" hint={`${BENDS_MIN} to ${BENDS_MAX}`} error={errors.bends}>
            <input
              id="bends"
              type="number"
              inputMode="numeric"
              min={BENDS_MIN}
              max={BENDS_MAX}
              step={1}
              value={raw.bends}
              onChange={(e) => set("bends", e.target.value)}
              aria-invalid={!!errors.bends}
              aria-describedby="bends-hint bends-error"
              className={`${input} ${errors.bends ? "border-[#b0480c]" : "border-ink/20"}`}
            />
          </Field>
          <Field id="quantity" label="Quantity" hint="Parts in the job" error={errors.quantity}>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={raw.quantity}
              onChange={(e) => set("quantity", e.target.value)}
              aria-invalid={!!errors.quantity}
              aria-describedby="quantity-hint quantity-error"
              className={`${input} ${errors.quantity ? "border-[#b0480c]" : "border-ink/20"}`}
            />
          </Field>
        </div>

        <div className="border-t border-ink/10 pt-5">
          <button
            type="button"
            onClick={async () => {
              const s = await getStudy();
              if (!s) return;
              setRaw(fromStudy(s));
              setCheckedId(s.id);
            }}
            className="w-full rounded-md border-2 border-accent px-4 py-2.5 text-sm font-semibold text-accent hover:bg-accent hover:text-white transition-colors"
          >
            Check against {studyId}
          </button>
          <p className="mt-2 text-xs text-ink/55">
            Fills in the study open in the viewer below and compares the estimate with its measured standard time.
          </p>
        </div>
      </form>

      {/* Output */}
      <div className="rounded-md border border-ink/15 bg-cream-raised p-5 md:p-6 flex flex-col gap-6" aria-live="polite">
        {prediction && result.ok ? (
          <>
            <Estimate prediction={prediction} inputs={result.inputs} />
            {comparing && study && <Comparison predicted={prediction.totalSeconds} study={study} />}
            <CompareMaterials inputs={result.inputs} onPick={(m) => set("material", m)} />
            <BendingForce inputs={result.inputs} />
          </>
        ) : (
          <div className="rounded-sm border-2 border-dashed border-ink/20 p-6 text-ink/70">
            <p className="font-semibold text-ink">Fix the highlighted fields to see an estimate.</p>
            <ul className="mt-2 list-disc pl-5 text-sm space-y-1">
              {Object.values(errors).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-auto border-t border-ink/10 pt-4 text-xs text-ink/60 leading-relaxed">
          Based on {meta.studyCount} time studies. Setup model R² {twoPlaces(model.setupSeconds.r2)}, mean error{" "}
          {model.setupSeconds.meanAbsPctError}%. Per-part model R² {twoPlaces(model.secondsPerPart.r2)}, mean error{" "}
          {model.secondsPerPart.meanAbsPctError}%. Cleanup uses the study average. How the calculator works is
          explained further down.
        </p>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      <p id={`${id}-hint`} className="mt-1 text-xs text-ink/55">
        {hint}
      </p>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-[#b0480c]">
          {error}
        </p>
      )}
    </div>
  );
}

function Estimate({
  prediction,
  inputs,
}: {
  prediction: ReturnType<typeof predictJobTime>;
  inputs: JobInputs;
}) {
  const { quantity, material } = inputs;
  const scrap = analysis.byMaterial[material];
  const { setupSeconds, runSeconds, cleanupSeconds, totalSeconds, secondsPerPart } = prediction;
  const parts = [
    { label: "Setup", seconds: setupSeconds, color: "bg-laser" },
    { label: `Run (${quantity} × ${formatMmSs(secondsPerPart)})`, seconds: runSeconds, color: "bg-accent" },
    { label: "Cleanup", seconds: cleanupSeconds, color: "bg-ink/40" },
  ];
  const setupShare = setupSeconds / totalSeconds;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
        <div>
          <p className="text-sm text-ink/60">Total job time</p>
          <p className={`hot-number font-display text-6xl leading-none mt-1 ${num}`}>{formatHMm(totalSeconds)}</p>
          <p className="mt-1 text-xs text-ink/55">hours:minutes</p>
        </div>
        <div>
          <p className="text-sm text-ink/60">Time per part</p>
          <p className={`text-3xl text-ink ${num}`}>{formatMmSs(secondsPerPart)}</p>
          <p className="mt-1 text-xs text-ink/55">m:ss</p>
        </div>
        <div>
          <p className="text-sm text-ink/60">Per part with setup</p>
          <p className={`text-3xl text-ink ${num}`}>{formatMmSs(totalSeconds / quantity)}</p>
          <p className="mt-1 text-xs text-ink/55">total ÷ quantity, m:ss</p>
        </div>
      </div>

      <div className="mt-8">
        <div
          className="flex h-10 w-full overflow-hidden rounded-sm"
          role="img"
          aria-label={parts.map((p) => `${p.label} ${Math.round((p.seconds / totalSeconds) * 100)}%`).join(", ")}
        >
          {parts.map((p) => (
            <div
              key={p.label}
              className={`${p.color} h-full transition-[width] duration-300 motion-reduce:transition-none border-r-2 border-cream-raised last:border-r-0`}
              style={{ width: `${(p.seconds / totalSeconds) * 100}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3 text-sm">
          {parts.map((p) => (
            <li key={p.label} className="flex items-start gap-2">
              <span className={`${p.color} mt-1 h-3 w-3 shrink-0 rounded-[2px]`} />
              <span>
                <span className="text-ink">{p.label}</span>
                <span className={`block text-ink/60 ${num}`}>
                  {formatMmSs(p.seconds)}, {Math.round((p.seconds / totalSeconds) * 100)}%
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink/75">
          {setupShare >= 0.5
            ? `Setup is ${Math.round(setupShare * 100)}% of this job. On a batch this small, setup dominates: running more parts per setup brings the time per part down fastest.`
            : `Running parts is ${Math.round((runSeconds / totalSeconds) * 100)}% of this job, so cycle time per part matters more than setup here.`}
        </p>
        <p className={`mt-3 flex items-start gap-2 rounded-sm bg-cream px-3 py-2 text-sm text-ink/75 ${num.replace("font-mono ", "")}`}>
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#a3221a]" aria-hidden />
          <span>
            {material}: pieces scrapped while dialing in the first part on {Math.round(scrap.pctJobsWithScrap)}% of
            jobs, {scrap.avgScrapPerJob.toFixed(2)} per job on average. That time is already in setup; what it adds
            is the material cost of those pieces.
          </span>
        </p>
      </div>
    </div>
  );
}

function Comparison({ predicted, study }: { predicted: number; study: TimeStudy }) {
  const actual = study.totals.standardSeconds;
  const diff = percentDifference(predicted, actual);
  return (
    <div className="rounded-sm border border-accent/40 bg-accent/[0.05] p-4">
      <p className="text-sm font-semibold text-ink">Checked against {study.id}</p>
      <dl className="mt-3 grid grid-cols-3 gap-4">
        <div>
          <dt className="text-xs text-ink/60">Predicted</dt>
          <dd className={`text-xl text-ink ${num}`}>{formatMmSs(predicted)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink/60">Measured standard</dt>
          <dd className={`text-xl text-ink ${num}`}>{formatMmSs(actual)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink/60">Difference</dt>
          <dd className={`text-xl font-semibold ${num} ${Math.abs(diff) <= 10 ? "text-accent" : "text-[#b0480c]"}`}>
            {diff > 0 ? "+" : ""}
            {diff.toFixed(1)}%
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-ink/55">Both in minutes:seconds. Delays are left out of the measured time, as on the sheet.</p>
    </div>
  );
}

// The same job in all three materials; picking one switches the calculator to it
function CompareMaterials({ inputs, onPick }: { inputs: JobInputs; onPick: (m: Material) => void }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">Same job in each material</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {MATERIALS.map((m) => {
          const total = predictJobTime(model, { ...inputs, material: m }).totalSeconds;
          const active = m === inputs.material;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onPick(m)}
              aria-pressed={active}
              className={`rounded-md border px-3 py-2 text-left transition-colors ${
                active ? "border-accent bg-accent/[0.08]" : "border-ink/15 hover:border-accent"
              }`}
            >
              <span className="block text-xs text-ink/60">{m}</span>
              <span className={`text-lg text-ink ${num}`}>{formatHMm(total)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Air-bending force for this material and thickness, and the press brakes rated for it
function BendingForce({ inputs }: { inputs: JobInputs }) {
  const factor = meta.materialProperties[inputs.material].tonnage_factor;
  const perFoot = bendingTonsPerFoot(inputs.thicknessIn, factor);
  const load = perFoot * BEND_LENGTH_FT;
  const able = machinesForBend(meta.machines, perFoot, BEND_LENGTH_FT);

  return (
    <div className="rounded-sm bg-cream p-4">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
        <p>
          <span className="block text-xs text-ink/60">Bending force</span>
          <span className={`text-2xl text-ink ${num}`}>{perFoot.toFixed(1)}</span>
          <span className="text-sm text-ink/70"> tons per foot</span>
        </p>
        <p>
          <span className="block text-xs text-ink/60">A {BEND_LENGTH_FT} ft bend needs</span>
          <span className={`text-2xl text-ink ${num}`}>{load.toFixed(0)}</span>
          <span className="text-sm text-ink/70"> tons</span>
        </p>
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2 text-sm">
        {meta.machines.map((m) => {
          const ok = able.includes(m);
          return (
            <li key={m} className={`flex items-center gap-2 ${ok ? "text-ink" : "text-ink/45"}`}>
              <span
                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                  ok ? "bg-accent" : "bg-ink/25"
                }`}
                aria-hidden
              >
                {ok ? "✓" : "–"}
              </span>
              {m}
              <span className="sr-only">{ok ? ": can handle it" : `: too small, rated ${machineTonnage(m)} tons`}</span>
            </li>
          );
        })}
      </ul>
      {able.length === 0 && (
        <p className="mt-2 text-sm font-semibold text-[#b0480c]">None of the {meta.machines.length} press brakes is rated for this load.</p>
      )}
      <p className="mt-3 text-xs text-ink/55">
        Air bending: 575 × t² ÷ V × tonnage factor, with a V-die opening of 8 × thickness. Tonnage factor for{" "}
        {inputs.material.toLowerCase()} is {factor}.
      </p>
    </div>
  );
}
