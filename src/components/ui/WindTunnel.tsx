"use client";

import { useEffect, useRef } from "react";

// Smoke-streak backdrop: air flows left to right through the section and around
// every element marked `data-flow-obstacle` (the project cards and the label).
// The flow field is a real potential-flow solve, not a fake: the stream function
// satisfies Laplace's equation on a grid, with each obstacle held at a constant
// value, so the streaks split in front of the cards, hug their sides and speed
// up through the gutters between them. A rake of smoke lines is traced through
// that field, and puffs ride along each line at the local air speed.

const CELL = 6; // px per grid cell in the solve, fine enough to resolve the 24px gutters
const COARSE_ITERATIONS = 300;
const FINE_ITERATIONS = 160;
const RAKE_SPACING = 18; // px between smoke lines at the inlet
const STEP_PX = 2.5; // px per integration step along a streamline
const PUFF_SPEED = 85; // px per second in the free stream
const PUFF_PERIOD = 150; // distance between puffs in the free stream, px
const PUFF_LENGTH = 0.55; // share of each period a puff covers
const PUFF_LEVELS = 6; // brightness steps a puff is drawn in
const PUFF_MAX_ALPHA = 0.42; // middle of a puff in fast air
const GUIDE_ALPHA = 0.06; // the faint full streamline under the puffs
const WAKE_AMPLITUDE = 7; // px the smoke churns sideways in a card's wake
const STALL_FADE_POINTS = 28; // steps over which a line fades into a card's face
const INTRO_SPEED = 1100; // px of flow per second as the smoke first fills the tunnel
const INTRO_FADE = 140; // px of flow over which the leading edge of the smoke fades in
const HOVER_BOOST = 2.4; // flow-rate multiplier while a card is hovered, like turning up the fan
const COLOR = "31,95,174"; // machine blue
const FAST_COLOR = "36,118,228"; // a brighter blue where the air speeds up

type Rect = { x: number; y: number; w: number; h: number };

type Field = {
  nx: number;
  ny: number;
  u: Float32Array;
  v: Float32Array;
  solid: Uint8Array;
};

// Position of an element relative to `root`, ignoring transforms (the cards slide
// in on entrance, which shouldn't move the obstacles)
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

// An obstacle's cells, and the ring of open cells just outside it
type Body = { inner: number[]; ring: number[] };
type Grid = { nx: number; ny: number; cell: number; psi: Float32Array; fixed: Uint8Array; bodies: Body[] };

// Stream function on a grid of `cell` px, with the walls and obstacles fixed.
// Obstacles round inward to the grid so the gutters between cards stay open.
function buildGrid(w: number, h: number, obstacles: Rect[], cell: number): Grid {
  const bodies: Body[] = [];
  const nx = Math.ceil(w / cell) + 1;
  const ny = Math.ceil(h / cell) + 1;
  const psi = new Float32Array(nx * ny);
  const fixed = new Uint8Array(nx * ny);

  // Uniform stream to start from, and on the walls of the test section
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      psi[k] = j * cell;
      if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) fixed[k] = 1;
    }
  }
  // Each obstacle is a streamline of its own, starting at the value the free
  // stream had at its middle
  for (const r of obstacles) {
    const c = r.y + r.h / 2;
    const i0 = Math.max(1, Math.ceil(r.x / cell));
    const i1 = Math.min(nx - 2, Math.floor((r.x + r.w) / cell));
    const j0 = Math.max(1, Math.ceil(r.y / cell));
    const j1 = Math.min(ny - 2, Math.floor((r.y + r.h) / cell));
    if (i1 < i0 || j1 < j0) continue;
    const body: Body = { inner: [], ring: [] };
    for (let j = j0 - 1; j <= j1 + 1; j++) {
      for (let i = i0 - 1; i <= i1 + 1; i++) {
        const k = j * nx + i;
        if (i >= i0 && i <= i1 && j >= j0 && j <= j1) {
          psi[k] = c;
          fixed[k] = 2;
          body.inner.push(k);
        } else {
          body.ring.push(k);
        }
      }
    }
    bodies.push(body);
  }
  return { nx, ny, cell, psi, fixed, bodies };
}

// Successive over-relaxation on Laplace's equation. Every few sweeps each
// obstacle's value floats to the average of the air around it, so it carries no
// net circulation; pinning it instead would force a fixed amount of air through
// the gutters between cards, however narrow they are.
function relax({ nx, ny, psi, fixed, bodies }: Grid, iterations: number) {
  const omega = 1.9;
  for (let it = 0; it < iterations; it++) {
    if (it % 8 === 0) {
      for (const { inner, ring } of bodies) {
        let sum = 0;
        for (const k of ring) sum += psi[k];
        const value = sum / ring.length;
        for (const k of inner) psi[k] = value;
      }
    }
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        if (fixed[k]) continue;
        const avg = 0.25 * (psi[k - 1] + psi[k + 1] + psi[k - nx] + psi[k + nx]);
        psi[k] += omega * (avg - psi[k]);
      }
    }
  }
}

function solveFlow(w: number, h: number, obstacles: Rect[]): Field {
  // Converge on a coarse grid first, then use it as the starting guess for the
  // fine one, which needs far fewer sweeps that way
  const coarse = buildGrid(w, h, obstacles, CELL * 2);
  relax(coarse, COARSE_ITERATIONS);
  const fine = buildGrid(w, h, obstacles, CELL);
  const { nx, ny, psi, fixed } = fine;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      if (fixed[k]) continue;
      const ci = Math.min(Math.floor(i / 2), coarse.nx - 2);
      const cj = Math.min(Math.floor(j / 2), coarse.ny - 2);
      const tx = i / 2 - ci;
      const ty = j / 2 - cj;
      const c = coarse.psi;
      const ck = cj * coarse.nx + ci;
      psi[k] =
        (c[ck] * (1 - tx) + c[ck + 1] * tx) * (1 - ty) + (c[ck + coarse.nx] * (1 - tx) + c[ck + coarse.nx + 1] * tx) * ty;
    }
  }
  relax(fine, FINE_ITERATIONS);
  const solid = fixed.map((f) => (f === 2 ? 1 : 0));

  // Velocity from the stream function: u = dψ/dy, v = -dψ/dx (free stream u = 1)
  const u = new Float32Array(nx * ny);
  const v = new Float32Array(nx * ny);
  for (let j = 1; j < ny - 1; j++) {
    for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      if (solid[k]) continue;
      u[k] = (psi[k + nx] - psi[k - nx]) / (2 * CELL);
      v[k] = -(psi[k + 1] - psi[k - 1]) / (2 * CELL);
    }
  }
  for (let j = 0; j < ny; j++) {
    u[j * nx] = u[j * nx + nx - 1] = 1;
  }
  return { nx, ny, u, v, solid };
}

// Bilinear sample of the velocity field; null inside an obstacle
function sample(f: Field, x: number, y: number): [number, number] | null {
  const gx = x / CELL;
  const gy = y / CELL;
  const i = Math.floor(gx);
  const j = Math.floor(gy);
  if (i < 0 || j < 0 || i >= f.nx - 1 || j >= f.ny - 1) return [1, 0];
  const k = j * f.nx + i;
  if (f.solid[k] && f.solid[k + 1] && f.solid[k + f.nx] && f.solid[k + f.nx + 1]) return null;
  const tx = gx - i;
  const ty = gy - j;
  const lerp = (a: Float32Array) =>
    (a[k] * (1 - tx) + a[k + 1] * tx) * (1 - ty) + (a[k + f.nx] * (1 - tx) + a[k + f.nx + 1] * tx) * ty;
  return [lerp(f.u), lerp(f.v)];
}

// One smoke line from the rake: its path through the flow, the time the air takes
// to reach each point (so puffs travel at the local speed), the local speed itself,
// and how deep each point sits in a card's wake. `stalled` lines ran into the face
// of a card instead of leaving the section, and fade out rather than stopping dead.
type Streamline = {
  xs: Float32Array;
  ys: Float32Array;
  ts: Float32Array;
  speed: Float32Array;
  wake: Float32Array;
  stalled: boolean;
};

// Potential flow closes up neatly behind a body, but real air breaks away off a
// blunt card's trailing corners and leaves a turbulent wake. This marks where
// that wake would be: strongest just behind the card, spreading and dying away
// over about a card's height downstream.
function wakeAt(obstacles: Rect[], x: number, y: number) {
  let best = 0;
  for (const r of obstacles) {
    const dx = x - (r.x + r.w);
    const len = Math.min(r.h, 320) * 1.1;
    if (dx < 0 || dx > len) continue;
    const half = r.h / 2 + 6 + dx * 0.25;
    const dy = Math.abs(y - (r.y + r.h / 2));
    if (dy > half) continue;
    const f = Math.min(1, dx / 30) * (1 - dx / len) * (1 - (dy / half) ** 4);
    if (f > best) best = f;
  }
  return best;
}

function traceStreamline(f: Field, obstacles: Rect[], y0: number, w: number, h: number): Streamline {
  const xs: number[] = [];
  const ys: number[] = [];
  const ts: number[] = [];
  const speed: number[] = [];
  let x = 0;
  let y = y0;
  let t = 0;
  let stalled = true;
  for (let n = 0; n < 5000; n++) {
    xs.push(x);
    ys.push(y);
    ts.push(t);
    if (x > w || y < 0 || y > h) {
      stalled = false;
      speed.push(1);
      break;
    }
    const vel = sample(f, x, y);
    const sp = vel ? Math.hypot(vel[0], vel[1]) : 0;
    speed.push(sp);
    // Ran into the stagnation point on a card's face
    if (!vel || sp < 0.03) break;
    // Midpoint step of about STEP_PX, timed at the local speed
    const dt = STEP_PX / sp;
    const mid = sample(f, x + (vel[0] * dt) / 2, y + (vel[1] * dt) / 2);
    if (!mid) break;
    x += mid[0] * dt;
    y += mid[1] * dt;
    t += dt;
  }
  const wake = xs.map((px, i) => wakeAt(obstacles, px, ys[i]));
  return {
    xs: Float32Array.from(xs),
    ys: Float32Array.from(ys),
    ts: Float32Array.from(ts),
    speed: Float32Array.from(speed),
    wake: Float32Array.from(wake),
    stalled,
  };
}

export default function WindTunnel({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !root || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let lines: Streamline[] = [];
    let offsets: number[] = [];
    let guide: Path2D | null = null;
    let raf = 0;
    let visible = false;
    let lastKey = "";
    // Flow clock, advanced each frame so the flow rate can ease up and down
    let sec = 0;
    let rate = 1;
    let targetRate = 1;
    let lastNow = 0;
    // How far along the flow the smoke has got since the tunnel was switched on;
    // Infinity once it has filled the section
    let front = reduce ? Infinity : 0;
    let maxT = 0;

    // The faint guide lines leave out the wakes, where the smoke churns, and stop
    // short of a card face where a stalled line fades out
    const buildGuide = (limit: number) => {
      const path = new Path2D();
      for (const { xs, ys, ts, wake, stalled } of lines) {
        const end = stalled ? xs.length - STALL_FADE_POINTS / 2 : xs.length;
        let pen = false;
        for (let i = 0; i < end && ts[i] <= limit; i++) {
          if (wake[i] > 0.15) {
            pen = false;
            continue;
          }
          if (pen) path.lineTo(xs[i], ys[i]);
          else path.moveTo(xs[i], ys[i]);
          pen = true;
        }
      }
      return path;
    };

    // Each line is drawn faintly end to end, with brighter puffs of smoke riding
    // along it. A puff covers the points whose flow time falls in a window that
    // moves with the clock, so puffs stretch and race through the gutters and
    // crawl where the air stalls in front of a card. Faster air reads brighter,
    // like a velocity plot, and puffs in a wake churn instead of running smooth.
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (guide) {
        ctx.strokeStyle = `rgba(${COLOR},${GUIDE_ALPHA})`;
        ctx.stroke(guide);
      }
      const clock = sec * PUFF_SPEED;
      // paths[fast][level]
      const paths = [0, 1].map(() => Array.from({ length: PUFF_LEVELS }, () => new Path2D()));
      lines.forEach(({ xs, ys, ts, speed, wake, stalled }, li) => {
        const phase = clock + offsets[li];
        const n = ts.length;
        const yAt = (i: number) => {
          const k = wake[i];
          if (k < 0.01) return ys[i];
          const x = xs[i];
          const churn = Math.sin(x * 0.055 - sec * 2.6 + li * 0.7) * 0.7 + Math.sin(x * 0.021 - sec * 1.3 + li * 1.9) * 0.3;
          return ys[i] + k * WAKE_AMPLITUDE * churn;
        };
        let open: Path2D | null = null;
        for (let i = 1; i < n && ts[i] <= front; i++) {
          const s = ((((ts[i] - phase) % PUFF_PERIOD) + PUFF_PERIOD) % PUFF_PERIOD) / PUFF_PERIOD;
          // Brightest in the middle of a puff, stronger where the air is fast,
          // and fading out where a line runs into a card's face
          const shape = s < PUFF_LENGTH ? Math.sin((Math.PI * s) / PUFF_LENGTH) : 0;
          const fast = Math.min(speed[i] / 1.8, 1);
          const fade = stalled ? Math.min(1, (n - 1 - i) / STALL_FADE_POINTS) : 1;
          const lead = Math.min(1, (front - ts[i]) / INTRO_FADE);
          const value = shape * (0.55 + 0.45 * fast) * fade * lead;
          if (value < 0.08) {
            open = null;
            continue;
          }
          const p = paths[speed[i] > 1.35 ? 1 : 0][Math.min(PUFF_LEVELS - 1, Math.floor(value * PUFF_LEVELS))];
          if (open !== p) p.moveTo(xs[i - 1], yAt(i - 1));
          p.lineTo(xs[i], yAt(i));
          open = p;
        }
      });
      paths.forEach((levels, fast) =>
        levels.forEach((p, level) => {
          ctx.strokeStyle = `rgba(${fast ? FAST_COLOR : COLOR},${(PUFF_MAX_ALPHA * (level + 1)) / PUFF_LEVELS})`;
          ctx.stroke(p);
        }),
      );
    };

    const frame = (now: number) => {
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0;
      lastNow = now;
      rate += (targetRate - rate) * Math.min(1, dt * 3);
      sec += dt * rate;
      if (front < maxT) {
        front += dt * INTRO_SPEED;
        if (front >= maxT) front = Infinity;
        guide = buildGuide(front);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && lines.length && !reduce) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lastNow = 0;
    };

    const setup = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const origin = offsetWithin(canvas, root);
      const obstacles: Rect[] = Array.from(root.querySelectorAll<HTMLElement>("[data-flow-obstacle]"))
        .filter((el) => el.offsetParent !== null)
        .map((el) => {
          const p = offsetWithin(el, root);
          return { x: p.x - origin.x, y: p.y - origin.y, w: el.offsetWidth, h: el.offsetHeight };
        });
      const key = `${w}x${h}:${obstacles.map((r) => `${r.x},${r.y},${r.w},${r.h}`).join(";")}`;
      if (!w || !h || key === lastKey) return;
      lastKey = key;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const field = solveFlow(w, h, obstacles);
      // Smoke rake: evenly spaced lines released from the left wall
      lines = [];
      for (let y = RAKE_SPACING / 2; y < h; y += RAKE_SPACING) lines.push(traceStreamline(field, obstacles, y, w, h));
      // Stagger neighbouring lines a little so the puffs don't march in vertical ranks
      offsets = lines.map((_, i) => Math.sin(i * 0.9) * PUFF_PERIOD * 0.12);
      maxT = Math.max(...lines.map((l) => l.ts[l.ts.length - 1] + INTRO_FADE));
      guide = buildGuide(front);

      if (reduce) {
        // A still picture of the streamlines instead of moving smoke
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(${COLOR},0.22)`;
        ctx.lineWidth = 1;
        ctx.stroke(guide);
        return;
      }
      draw();
      start();
    };

    let pending = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(setup);
    });
    // Solve once the section is about a screen away, and only animate while it's on screen
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        setup();
        ro.observe(root);
      },
      { rootMargin: "100% 0px" },
    );
    const onScreen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    // Hovering a card turns up the flow rate
    const onOver = (e: PointerEvent) => {
      targetRate = (e.target as Element).closest("[data-flow-obstacle]") ? HOVER_BOOST : 1;
    };
    const onLeave = () => {
      targetRate = 1;
    };
    root.addEventListener("pointerover", onOver);
    root.addEventListener("pointerleave", onLeave);
    near.observe(root);
    onScreen.observe(root);

    return () => {
      stop();
      cancelAnimationFrame(pending);
      ro.disconnect();
      near.disconnect();
      onScreen.disconnect();
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none ${className}`} />;
}
