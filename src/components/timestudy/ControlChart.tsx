"use client";

import { useEffect, useRef, useState } from "react";

// An SVG control chart: individuals on top, an optional moving range panel below, both on
// one x scale. Out-of-limit points are red triangles with a text label, so the signal
// doesn't rely on color. Wide series scroll sideways inside their own box on phones.

export interface ChartPoint {
  key: string;
  value: number;
  flagged: boolean;
  // Drawn as a hollow ring (scrapped parts)
  hollow?: boolean;
  // Text beside a flagged point
  label?: string;
  tip: string[];
  onSelect?: () => void;
}

export interface ChartLimits {
  cl: number;
  // One value for an I chart, one per point for a p-chart
  ucl: number | number[];
  lcl: number | number[];
}

const BLUE = "#1f5fae";
const RED = "#a3221a";
const INK = "#15171a";
const M = { top: 22, right: 72, bottom: 26, left: 48 };
const PX_PER_POINT = 9;

const at = (v: number | number[], i: number) => (Array.isArray(v) ? v[i] : v);

// About five round ticks across [lo, hi]
function niceTicks(lo: number, hi: number, count = 5) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(+t.toFixed(10));
  return ticks;
}

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

export default function ControlChart({
  points,
  limits,
  format,
  ariaLabel,
  xLabel,
  xTickEvery = 10,
  height = 220,
  mr,
  limitLabels = true,
}: {
  points: ChartPoint[];
  limits: ChartLimits;
  format: (v: number) => string;
  ariaLabel: string;
  xLabel: string;
  xTickEvery?: number;
  height?: number;
  mr?: { values: number[]; uclMr: number };
  limitLabels?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const available = useWidth(box);
  const [hover, setHover] = useState<number | null>(null);

  const width = Math.max(available, M.left + M.right + points.length * PX_PER_POINT);
  const plotW = width - M.left - M.right;
  const n = points.length;
  const x = (i: number) => M.left + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);

  const uclAll = points.map((_, i) => at(limits.ucl, i));
  const lclAll = points.map((_, i) => at(limits.lcl, i));
  const values = points.map((p) => p.value);
  let lo = Math.min(...values, ...lclAll);
  let hi = Math.max(...values, ...uclAll);
  const pad = (hi - lo) * 0.08 || 1;
  lo -= pad;
  hi += pad;
  if (Math.min(...values, ...lclAll) >= 0 && lo < 0) lo = 0;
  const y = (v: number) => M.top + (1 - (v - lo) / (hi - lo)) * (height - M.top - M.bottom);

  const mrHeight = 110;
  const mrHi = mr ? Math.max(...mr.values, mr.uclMr) * 1.1 : 1;
  const mrY = (v: number) => 14 + (1 - v / mrHi) * (mrHeight - 14 - M.bottom);

  const line = (pts: [number, number][]) => pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
  const varying = Array.isArray(limits.ucl);
  const limitPath = (v: number | number[]) =>
    Array.isArray(v)
      ? // A short tick at each job's own limit, not joined up
        v.map((u, i) => `M${(x(i) - PX_PER_POINT / 2 + 1).toFixed(1)},${y(u).toFixed(1)}h${PX_PER_POINT - 2}`).join("")
      : line([[M.left, y(v)], [width - M.right, y(v)]]);

  const hovered = hover !== null ? points[hover] : null;

  // Labels go above their marker, or below it when they'd run into the previous label
  const labelBelow = new Set<number>();
  let lastAbove = -Infinity;
  points.forEach((p, i) => {
    if (!p.flagged || !p.label) return;
    const w = p.label.length * 6.5;
    if (x(i) - lastAbove < w + 4) labelBelow.add(i);
    else lastAbove = x(i);
  });

  return (
    <div ref={box} className="relative overflow-x-auto overscroll-x-contain" role="group" aria-label={ariaLabel}>
      <div className="relative" style={{ width }}>
        <svg width={width} height={height} className="block" aria-hidden>
          {niceTicks(lo, hi).map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={INK} strokeOpacity={0.06} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK} fillOpacity={0.55} className="tabular-nums">
                {format(t)}
              </text>
            </g>
          ))}

          {/* Limits: center line solid, control limits dashed */}
          <path d={limitPath(limits.ucl)} fill="none" stroke={RED} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray={varying ? undefined : "5 4"} />
          <path d={limitPath(limits.lcl)} fill="none" stroke={RED} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray={varying ? undefined : "5 4"} />
          <line x1={M.left} x2={width - M.right} y1={y(limits.cl)} y2={y(limits.cl)} stroke={INK} strokeOpacity={0.45} strokeWidth={1.5} />
          {limitLabels &&
            ([
              ["UCL", varying ? null : (limits.ucl as number)],
              ["CL", limits.cl],
              ["LCL", varying ? null : (limits.lcl as number)],
            ] as const).map(
              ([name, v]) =>
                v !== null && (
                  <text key={name} x={width - M.right + 6} y={y(v)} dy="0.32em" fontSize={11} fill={INK} fillOpacity={0.7} className="tabular-nums">
                    {name} {format(v)}
                  </text>
                )
            )}

          <path d={line(points.map((p, i) => [x(i), y(p.value)]))} fill="none" stroke={BLUE} strokeOpacity={0.55} strokeWidth={1.5} />

          {hover !== null && (
            <line x1={x(hover)} x2={x(hover)} y1={M.top - 8} y2={height - M.bottom} stroke={INK} strokeOpacity={0.25} />
          )}

          {points.map((p, i) => {
            const cx = x(i);
            const cy = y(p.value);
            if (p.flagged) {
              return (
                <g key={p.key}>
                  <path d={`M${cx},${cy - 7}L${cx + 6.5},${cy + 4.5}L${cx - 6.5},${cy + 4.5}Z`} fill={RED} stroke="#fafbfc" strokeWidth={1.5} />
                  {p.label && (
                    <text x={cx} y={labelBelow.has(i) ? cy + 17 : cy - 11} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={RED}>
                      {p.label}
                    </text>
                  )}
                </g>
              );
            }
            return p.hollow ? (
              <circle key={p.key} cx={cx} cy={cy} r={4} fill="#fafbfc" stroke={BLUE} strokeWidth={2} />
            ) : (
              <circle key={p.key} cx={cx} cy={cy} r={hover === i ? 5 : 4} fill={BLUE} stroke="#fafbfc" strokeWidth={1.5} />
            );
          })}

          {points.map(
            (_, i) =>
              (i % xTickEvery === 0 || i === n - 1) && (
                <text key={i} x={x(i)} y={height - 8} textAnchor="middle" fontSize={11} fill={INK} fillOpacity={0.55} className="tabular-nums">
                  {i + 1}
                </text>
              )
          )}
        </svg>

        {mr && (
          <svg width={width} height={mrHeight} className="block" aria-hidden>
            <text x={M.left} y={10} fontSize={11} fill={INK} fillOpacity={0.7}>
              Moving range
            </text>
            <line x1={M.left} x2={width - M.right} y1={mrY(0)} y2={mrY(0)} stroke={INK} strokeOpacity={0.2} />
            <line x1={M.left} x2={width - M.right} y1={mrY(mr.uclMr)} y2={mrY(mr.uclMr)} stroke={RED} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={width - M.right + 6} y={mrY(mr.uclMr)} dy="0.32em" fontSize={11} fill={INK} fillOpacity={0.7} className="tabular-nums">
              UCL {format(mr.uclMr)}
            </text>
            <path d={line(mr.values.map((v, i) => [x(i + 1), mrY(v)]))} fill="none" stroke={BLUE} strokeOpacity={0.55} strokeWidth={1.5} />
            {mr.values.map((v, i) =>
              v > mr.uclMr ? (
                <path key={i} d={`M${x(i + 1)},${mrY(v) - 6}L${x(i + 1) + 5.5},${mrY(v) + 4}L${x(i + 1) - 5.5},${mrY(v) + 4}Z`} fill={RED} />
              ) : (
                <circle key={i} cx={x(i + 1)} cy={mrY(v)} r={3} fill={BLUE} />
              )
            )}
            {hover !== null && hover > 0 && (
              <line x1={x(hover)} x2={x(hover)} y1={14} y2={mrHeight - M.bottom} stroke={INK} strokeOpacity={0.25} />
            )}
          </svg>
        )}
        <p className="pl-12 text-xs text-ink/55">{xLabel}</p>

        {/* Hit targets wider than the marks: one column per point */}
        <div className="absolute flex" style={{ left: M.left - plotW / Math.max(n - 1, 1) / 2, top: 0, width: plotW + plotW / Math.max(n - 1, 1), height }}>
          {points.map((p, i) => {
            const common = {
              className: `h-full flex-1 ${p.onSelect ? "cursor-pointer" : "cursor-default"} focus-visible:outline-2 focus-visible:outline-accent`,
              onMouseEnter: () => setHover(i),
              onMouseLeave: () => setHover((h) => (h === i ? null : h)),
            };
            return p.onSelect ? (
              <button
                key={p.key}
                type="button"
                {...common}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={p.onSelect}
                aria-label={`${p.tip.join(". ")}. Open in the time study viewer`}
              />
            ) : (
              <span key={p.key} {...common} aria-hidden />
            );
          })}
        </div>

        {hovered && hover !== null && (
          <div
            className="pointer-events-none absolute z-20 w-max max-w-64 rounded-md border border-ink/15 bg-white px-3 py-2 text-xs text-ink shadow-lg"
            style={{
              left: Math.min(Math.max(x(hover) - 60, 4), width - 260),
              top: Math.max(y(hovered.value) - 14, 0),
              transform: "translateY(-100%)",
            }}
          >
            {hovered.tip.map((t, i) => (
              <p key={i} className={i === 0 ? "font-semibold" : "text-ink/70"}>
                {t}
              </p>
            ))}
            {hovered.onSelect && <p className="mt-1 text-accent">Click to open in the viewer</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// Text alternative for a chart: a collapsible table
export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { key: string; cells: React.ReactNode[]; flagged?: boolean }[];
}) {
  return (
    <details className="group mt-3 text-sm">
      <summary className="cursor-pointer text-accent font-semibold rounded-sm focus-visible:outline-2 focus-visible:outline-accent">
        <span className="group-open:hidden">Show the data as a table</span>
        <span className="hidden group-open:inline">Hide the table</span>
      </summary>
      <div className="mt-2 max-h-80 overflow-auto rounded-sm border border-ink/15">
        <table className="w-full text-xs tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-cream">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-3 py-2 text-left font-semibold text-ink/60 border-b border-ink/15">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className={r.flagged ? "bg-[#fbe4e1]" : "even:bg-cream/60"}>
                {r.cells.map((c, i) => (
                  <td key={i} className="px-3 py-1.5 border-b border-ink/10 text-ink whitespace-nowrap">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
