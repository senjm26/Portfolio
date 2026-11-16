import type { ReactNode } from "react";

// Backdrop for the Education section: a sheet off an engineering computation
// pad, the pale green gridded paper ME coursework is done on, with the pad's
// pre-printed header filled in by hand. Put it first inside a `relative`
// section with a `relative` content wrapper.

// One pre-printed header field: small green label, value written in by hand
function Field({ label, value, className = "" }: { label: string; value?: string; className?: string }) {
  return (
    <div className={`flex items-baseline gap-2 px-2.5 py-1.5 min-w-0 ${className}`}>
      <span className="shrink-0 font-mono text-[8px] tracking-[0.18em] text-pad-ink">{label}</span>
      {value && <span className="truncate font-hand text-[15px] leading-none text-pencil">{value}</span>}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex divide-x divide-pad-line/50">{children}</div>;
}

export default function ComputationPad({ project, sheet, of }: { project: string; sheet: number; of: number }) {
  return (
    <div aria-hidden className="pointer-events-none select-none absolute inset-0 pad-paper">
      {/* The pad's pre-printed header: a heavier double rule, the field boxes,
          and the pad's title block on the right */}
      <div className="absolute inset-x-6 md:inset-x-10 top-5 md:top-7 flex border-2 border-pad-line/60 bg-pad/70">
        <div className="flex-1 min-w-0 divide-y divide-pad-line/50">
          <Row>
            <Field label="PROJECT" value={project} className="flex-[3]" />
            <Field label="JOB NO." value="RPI-MANE" className="hidden sm:flex flex-[2]" />
          </Row>
          <Row>
            <Field label="COMPUTED BY" value="J. Sen" className="flex-[2]" />
            <Field label="DATE" value="11/2026" className="hidden sm:flex flex-1" />
            <Field label="CHECKED BY" className="hidden md:flex flex-[2]" />
            <Field label="DATE" className="hidden md:flex flex-1" />
          </Row>
        </div>
        <div className="flex w-24 md:w-28 shrink-0 flex-col items-center justify-center border-l-2 border-pad-line/60">
          <span className="font-mono text-[8px] tracking-[0.18em] text-pad-ink">SHEET</span>
          <span className="font-hand text-[17px] leading-tight text-pencil">
            {sheet} of {of}
          </span>
        </div>
      </div>
    </div>
  );
}
