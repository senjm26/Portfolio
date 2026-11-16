import type { ReactNode } from "react";

// Frames a light section as one sheet of an engineering drawing set: trim line,
// border with zone numbers and letters, a faint drafting grid, centering marks,
// and a title block that names the section like a part. Plain HTML and CSS, so
// it costs nothing at runtime. Put it first inside a `relative` section and give
// the section's content wrapper `relative` so it paints above the sheet.

export const SHEET_COUNT = 1;

const COLS = [8, 7, 6, 5, 4, 3, 2, 1];
const ROWS = ["D", "C", "B", "A"];

function Cell({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`border-ink/40 px-1.5 pt-1 leading-none ${className}`}>
      <div className="font-mono text-[7px] tracking-[0.12em] text-ink/45">{label}</div>
      <div className="mt-1 font-mono text-[10px] text-ink/70">{children}</div>
    </div>
  );
}

export default function DrawingSheet({ title, sheet }: { title: string; sheet: number }) {
  const dwg = `JS-${String(sheet).padStart(3, "0")}`;

  return (
    <div aria-hidden className="pointer-events-none select-none absolute inset-0">
      {/* Trim line and the drawing border, with the drafting grid inside it */}
      <div className="absolute inset-2 md:inset-[10px] border border-ink/20" />
      <div className="sheet-grid absolute inset-3.5 md:inset-[26px] border-[1.5px] border-ink/35" />

      {/* Zone numbers along the top and bottom, letters down the sides */}
      {(["top-[10px]", "bottom-[10px]"] as const).map((pos) => (
        <div key={pos} className={`hidden md:flex absolute inset-x-[26px] h-4 ${pos}`}>
          {COLS.map((n) => (
            <span
              key={n}
              className="flex-1 border-l first:border-l-0 border-ink/25 text-center font-mono text-[9px] leading-4 text-ink/40"
            >
              {n}
            </span>
          ))}
        </div>
      ))}
      {(["left-[10px]", "right-[10px]"] as const).map((pos) => (
        <div key={pos} className={`hidden md:flex flex-col absolute inset-y-[26px] w-4 ${pos}`}>
          {ROWS.map((r) => (
            <span
              key={r}
              className="flex-1 flex items-center justify-center border-t first:border-t-0 border-ink/25 font-mono text-[9px] text-ink/40"
            >
              {r}
            </span>
          ))}
        </div>
      ))}

      {/* Centering marks */}
      <span className="hidden md:block absolute left-1/2 top-[26px] h-3.5 w-[1.5px] bg-ink/45" />
      <span className="hidden md:block absolute left-1/2 bottom-[26px] h-3.5 w-[1.5px] bg-ink/45" />
      <span className="hidden md:block absolute top-1/2 left-[26px] w-3.5 h-[1.5px] bg-ink/45" />
      <span className="hidden md:block absolute top-1/2 right-[26px] w-3.5 h-[1.5px] bg-ink/45" />

      {/* Title block */}
      <div
        data-flow-obstacle
        className="hidden lg:grid absolute right-[26px] bottom-[26px] w-[300px] grid-cols-[70px_90px_70px_70px] grid-rows-[28px_28px_28px] border-l-[1.5px] border-t-[1.5px] border-ink/40 bg-cream-raised/80"
      >
        <Cell label="TITLE" className="col-span-2 border-r border-b">
          <span className="font-display text-[13px] tracking-[0.08em] text-ink/75">{title}</span>
        </Cell>
        <Cell label="DWG NO." className="col-span-2 border-b">{dwg}</Cell>
        <Cell label="DRAWN" className="border-r border-b">J. SEN</Cell>
        <Cell label="UNITS" className="border-r border-b">MM</Cell>
        <Cell label="SCALE" className="border-r border-b">1:1</Cell>
        <Cell label="REV" className="border-b">A</Cell>
        {/* Third-angle projection symbol */}
        <div className="border-r border-ink/40 flex items-center justify-center">
          <svg width="46" height="20" viewBox="0 0 46 20" fill="none" stroke="currentColor" strokeWidth="0.9" className="text-ink/60">
            <path d="M2 6 L18 3 L18 17 L2 14 Z" />
            <circle cx="34" cy="10" r="8" />
            <circle cx="34" cy="10" r="4.5" />
          </svg>
        </div>
        <Cell label="TOLERANCE" className="border-r">±0.1</Cell>
        <Cell label="SHEET" className="col-span-2">
          {sheet} OF {SHEET_COUNT}
        </Cell>
      </div>
    </div>
  );
}
