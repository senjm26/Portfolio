"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MATERIALS, BENDS_MAX, BENDS_MIN, formatHMm, formatMmSs, predictJobTime, type JobTimeModel, type Material } from "@/lib/jobTime";

// A pocket version of the press brake calculator for the home page. Steppers and a
// dropdown instead of free text, so every input is always valid. The model comes in
// as a prop so the page doesn't ship the whole time-study dataset.

const num = "font-mono tabular-nums";
const QTY_MAX = 500;

export default function MiniCalculator({ model, thicknesses }: { model: JobTimeModel; thicknesses: number[] }) {
  const [material, setMaterial] = useState<Material>("Steel");
  const [thicknessIn, setThickness] = useState(0.125);
  const [bends, setBends] = useState(3);
  const [quantity, setQuantity] = useState(10);

  const p = predictJobTime(model, { material, thicknessIn, bends, quantity });
  const parts = [
    { label: "Setup", seconds: p.setupSeconds, color: "bg-laser" },
    { label: "Run", seconds: p.runSeconds, color: "bg-accent" },
    { label: "Cleanup", seconds: p.cleanupSeconds, color: "bg-ink/40" },
  ];

  return (
    <div className="rounded-md bg-cream-raised text-ink p-4 sm:p-5 md:p-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)]">
      <p className="text-sm font-semibold text-ink">Try it: estimate a press brake job</p>

      <div className="mt-4 grid grid-cols-3 gap-px rounded-md border border-ink/20 bg-ink/20 overflow-hidden" role="radiogroup" aria-label="Material">
        {MATERIALS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={material === m}
            onClick={() => setMaterial(m)}
            className={`px-2 py-2 text-sm transition-colors ${
              material === m ? "bg-accent text-white font-semibold" : "bg-cream-raised text-ink hover:bg-cream"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Thickness gets its own row on phones so the steppers keep room for their numbers */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
        <label className="block col-span-2 sm:col-span-1">
          <span className="text-xs text-ink/60">Thickness</span>
          <select
            value={thicknessIn}
            onChange={(e) => setThickness(Number(e.target.value))}
            className={`mt-1 w-full rounded-md border border-ink/20 bg-cream-raised px-2 py-2 text-sm ${num} focus:outline-none focus:ring-2 focus:ring-accent`}
          >
            {thicknesses.map((t) => (
              <option key={t} value={t}>
                {t.toFixed(3)} in
              </option>
            ))}
          </select>
        </label>
        <Stepper label="Bends" value={bends} min={BENDS_MIN} max={BENDS_MAX} onChange={setBends} />
        <Stepper label="Quantity" value={quantity} min={1} max={QTY_MAX} onChange={setQuantity} />
      </div>

      <div className="mt-6 flex items-end justify-between gap-4" aria-live="polite">
        <div>
          <p className="text-xs text-ink/60">Total job time</p>
          <p className={`hot-number font-display text-5xl leading-none mt-1 ${num}`}>{formatHMm(p.totalSeconds)}</p>
          <p className="mt-1 text-xs text-ink/55">hours:minutes</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink/60">Per part</p>
          <p className={`text-2xl ${num}`}>{formatMmSs(p.secondsPerPart)}</p>
          <p className="mt-1 text-xs text-ink/55">m:ss</p>
        </div>
      </div>

      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-sm" aria-hidden>
        {parts.map((part) => (
          <div
            key={part.label}
            className={`${part.color} h-full border-r-2 border-cream-raised last:border-r-0 transition-[width] duration-300 motion-reduce:transition-none`}
            style={{ width: `${(part.seconds / p.totalSeconds) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/70">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-1.5">
            <span className={`${part.color} h-2.5 w-2.5 rounded-[2px]`} aria-hidden />
            {part.label} <span className={num}>{Math.round((part.seconds / p.totalSeconds) * 100)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink/50">Demo model fitted to synthetic data that mirrors my real studies.</p>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const button =
    "flex w-8 shrink-0 items-center justify-center text-ink/70 hover:bg-cream hover:text-accent disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div>
      <span className="text-xs text-ink/60" id={`mini-${label}`}>
        {label}
      </span>
      <div className="mt-1 flex h-[38px] rounded-md border border-ink/20 overflow-hidden focus-within:ring-2 focus-within:ring-accent">
        <button type="button" className={button} onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
          <Minus size={14} />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          aria-labelledby={`mini-${label}`}
          onChange={(e) => {
            const v = Math.round(Number(e.target.value));
            if (Number.isFinite(v)) onChange(clamp(v));
          }}
          className={`w-full min-w-0 bg-transparent text-center text-sm ${num} focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`}
        />
        <button type="button" className={button} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}>
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
