"use client";

import { useEffect, useRef } from "react";

// Backdrop for Beyond Engineering: a topographic map, for the Eagle Scout side
// of things. Contour lines are traced (marching squares) through a made-up
// terrain, with every fifth one heavier as an index contour, and a dashed trail
// winds from left to right through a numbered waypoint beside each element
// marked `data-waypoint`, switching back across the gaps between them.
// Drawn once, when the section comes near.

const CELL = 9; // px per terrain sample
const INTERVAL = 0.075; // terrain height between contours
const TOPO = "140,100,64"; // contour brown
const TRAIL = "196,82,31"; // trail red-orange
const TURN_RADIUS = 60; // px, how wide the trail swings round a switchback
const MEANDER = 14; // px the trail wanders either side of its line

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rolling hills: a handful of soft peaks plus long ridges, in CSS px
function makeTerrain(w: number, h: number) {
  const rand = mulberry32(17);
  const peaks = Array.from({ length: Math.max(4, Math.round((w * h) / 140000)) }, () => ({
    x: rand() * w,
    y: rand() * h,
    r: 120 + rand() * 260,
    a: (rand() < 0.75 ? 1 : -0.6) * (0.5 + rand() * 0.7),
  }));
  const p1 = rand() * 6.28;
  const p2 = rand() * 6.28;
  return (x: number, y: number) => {
    let z = 0.25 * Math.sin(x / 210 + y / 340 + p1) + 0.15 * Math.sin(x / 95 - y / 160 + p2);
    for (const p of peaks) z += p.a * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (p.r * p.r));
    return z;
  };
}

function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

type Rect = { x: number; y: number; w: number; h: number };

function drawMap(canvas: HTMLCanvasElement, w: number, h: number, cards: Rect[]) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Sample the terrain on a grid
  const terrain = makeTerrain(w, h);
  const nx = Math.ceil(w / CELL) + 1;
  const ny = Math.ceil(h / CELL) + 1;
  const z = new Float32Array(nx * ny);
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v = terrain(i * CELL, j * CELL);
      z[j * nx + i] = v;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }

  // Marching squares, one level at a time; edges interpolated so lines run smooth
  const first = Math.ceil(lo / INTERVAL);
  const last = Math.floor(hi / INTERVAL);
  for (let n = first; n <= last; n++) {
    const level = n * INTERVAL;
    const index = n % 5 === 0;
    ctx.beginPath();
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = z[j * nx + i];
        const b = z[j * nx + i + 1];
        const c = z[(j + 1) * nx + i + 1];
        const d = z[(j + 1) * nx + i];
        const pts: [number, number][] = [];
        const x0 = i * CELL;
        const y0 = j * CELL;
        if (a < level !== b < level) pts.push([x0 + ((level - a) / (b - a)) * CELL, y0]);
        if (b < level !== c < level) pts.push([x0 + CELL, y0 + ((level - b) / (c - b)) * CELL]);
        if (d < level !== c < level) pts.push([x0 + ((level - d) / (c - d)) * CELL, y0 + CELL]);
        if (a < level !== d < level) pts.push([x0, y0 + ((level - a) / (d - a)) * CELL]);
        for (let k = 0; k + 1 < pts.length; k += 2) {
          ctx.moveTo(pts[k][0], pts[k][1]);
          ctx.lineTo(pts[k + 1][0], pts[k + 1][1]);
        }
      }
    }
    ctx.strokeStyle = `rgba(${TOPO},${index ? 0.28 : 0.14})`;
    ctx.lineWidth = index ? 1.3 : 0.8;
    ctx.stroke();
  }

  if (!cards.length) return;

  // Waypoints sit in the open ground beside each card, or above it when the card
  // spans the whole width (phones)
  const waypoints = cards.map((c) => {
    const left = c.x;
    const right = w - (c.x + c.w);
    if (Math.max(left, right) < 90) return { x: c.x + c.w / 2, y: c.y - 34, side: 0 };
    return right >= left
      ? { x: c.x + c.w + Math.min(64, right * 0.4), y: c.y + 36, side: 1 }
      : { x: c.x - Math.min(64, left * 0.4), y: c.y + 36, side: -1 };
  });

  // The route: in from the left edge above the first card, down the open side
  // of each card, a switchback across the gap below it to the next waypoint,
  // and out the right edge past the last card
  const route: { x: number; y: number }[] = [{ x: 0, y: cards[0].y - 46 }];
  waypoints.forEach((p, k) => {
    if (k === 0 && p.side !== 0) route.push({ x: p.x, y: cards[0].y - 46 });
    route.push(p);
    const c = cards[k];
    const next = cards[k + 1];
    const gapY = next ? (c.y + c.h + next.y) / 2 : c.y + c.h + 56;
    if (p.side !== 0) route.push({ x: p.x, y: gapY });
    if (next && waypoints[k + 1].side !== 0) route.push({ x: waypoints[k + 1].x, y: gapY });
    if (!next) route.push({ x: w, y: gapY });
  });

  // Round every corner of the route into a wide bend, so the switchbacks curve
  // round like a path cut into a hillside instead of turning square
  const base: { x: number; y: number }[] = [route[0]];
  const lineTo = (x: number, y: number) => {
    const from = base[base.length - 1];
    const n = Math.max(1, Math.round(Math.hypot(x - from.x, y - from.y) / 5));
    for (let s = 1; s <= n; s++) base.push({ x: from.x + ((x - from.x) * s) / n, y: from.y + ((y - from.y) * s) / n });
  };
  for (let k = 1; k < route.length - 1; k++) {
    const a = route[k - 1];
    const b = route[k];
    const c = route[k + 1];
    const ab = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const bc = Math.hypot(c.x - b.x, c.y - b.y) || 1;
    const r1 = Math.min(TURN_RADIUS, ab / 2);
    const r2 = Math.min(TURN_RADIUS, bc / 2);
    const p1 = { x: b.x - ((b.x - a.x) / ab) * r1, y: b.y - ((b.y - a.y) / ab) * r1 };
    const p2 = { x: b.x + ((c.x - b.x) / bc) * r2, y: b.y + ((c.y - b.y) / bc) * r2 };
    lineTo(p1.x, p1.y);
    for (let s = 1; s <= 12; s++) {
      const t = s / 12;
      base.push({
        x: (1 - t) ** 2 * p1.x + 2 * (1 - t) * t * b.x + t * t * p2.x,
        y: (1 - t) ** 2 * p1.y + 2 * (1 - t) * t * b.y + t * t * p2.y,
      });
    }
  }
  lineTo(route[route.length - 1].x, route[route.length - 1].y);

  // Then let it meander: one smooth wander along the whole length, made of a few
  // layered waves, easing to nothing at the trailhead and at each waypoint so the
  // markers sit on the path
  const arc = [0];
  for (let k = 1; k < base.length; k++) arc.push(arc[k - 1] + Math.hypot(base[k].x - base[k - 1].x, base[k].y - base[k - 1].y));
  const nearest = (p: { x: number; y: number }) => {
    let best = 0;
    for (let k = 1; k < base.length; k++) {
      if ((base[k].x - p.x) ** 2 + (base[k].y - p.y) ** 2 < (base[best].x - p.x) ** 2 + (base[best].y - p.y) ** 2) best = k;
    }
    return best;
  };
  const stops = waypoints.map(nearest);
  const pins = [0, ...stops.map((k) => arc[k])];
  const rand = mulberry32(5);
  const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
  const pts = base.map((p, k) => {
    const prev = base[Math.max(0, k - 1)];
    const next = base[Math.min(base.length - 1, k + 1)];
    const len = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
    const s = arc[k];
    const d = Math.min(...pins.map((q) => Math.abs(s - q)));
    const pin = Math.min(1, d / 60) ** 2 * (3 - 2 * Math.min(1, d / 60));
    const wander =
      MEANDER * pin * (0.6 * Math.sin(s / 90 + ph[0]) + 0.28 * Math.sin(s / 41 + ph[1]) + 0.12 * Math.sin(s / 19 + ph[2]));
    return { x: p.x - ((next.y - prev.y) / len) * wander, y: p.y + ((next.x - prev.x) / len) * wander };
  });

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
  ctx.lineJoin = "round";
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = `rgba(${TRAIL},0.7)`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Numbered waypoint markers
  ctx.font = "600 10px var(--font-geist-mono), ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  stops.forEach((at, k) => {
    const p = pts[at];
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#fafbfc";
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = `rgba(${TRAIL},0.9)`;
    ctx.stroke();
    ctx.fillStyle = `rgb(${TRAIL})`;
    ctx.fillText(String(k + 1), p.x, p.y + 0.5);
  });
}

export default function TopoMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const root = canvas?.closest("section");
    if (!canvas || !host || !root) return;

    let lastKey = "";
    const redraw = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const cards: Rect[] = Array.from(root.querySelectorAll<HTMLElement>("[data-waypoint]")).map((el) => {
        const p = offsetWithin(el, root);
        return { x: p.x, y: p.y, w: el.offsetWidth, h: el.offsetHeight };
      });
      const key = `${w}x${h}:${cards.map((c) => `${c.x},${c.y},${c.w},${c.h}`).join(";")}`;
      if (!w || !h || key === lastKey) return;
      lastKey = key;
      drawMap(canvas, w, h, cards);
    };
    const ro = new ResizeObserver(redraw);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        redraw();
        ro.observe(root);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
