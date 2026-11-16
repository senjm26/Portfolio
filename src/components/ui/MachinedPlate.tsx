"use client";

import { useEffect, useRef } from "react";

// Backdrop for the Experience section: a steel plate faced on a mill with a fly
// cutter, which the weld timeline is laid down on. A fly cutter's single tool
// sweeps a wide arc as the table feeds past it, leaving overlapping arcs a feed
// apart; the plate is faced in a few side-by-side passes, each of which catches
// the light slightly differently. Drawn once, at CSS resolution since it's soft.

const BASE = "#e8eaed";
const FEED = 4.5; // px between tool marks
const TOOL_RADIUS = 360; // px

// Small seeded PRNG so the plate looks the same on every redraw
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawPlate(canvas: HTMLCanvasElement, w: number, h: number) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rand = mulberry32(31);

  ctx.fillStyle = BASE;
  ctx.fillRect(0, 0, w, h);

  const band = TOOL_RADIUS * 1.55; // stepover between passes
  for (let yc = band / 2 - 40, pass = 0; yc - band / 2 < h; yc += band, pass++) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yc - band / 2, w, band);
    ctx.clip();

    // Each pass sits at a slightly different angle to the light
    ctx.fillStyle = pass % 2 ? "rgba(255,255,255,0.22)" : "rgba(20,22,26,0.025)";
    ctx.fillRect(0, yc - band / 2, w, band);

    ctx.lineWidth = 1;
    for (let x = -TOOL_RADIUS, i = 0; x < w + TOOL_RADIUS; x += FEED, i++) {
      ctx.beginPath();
      ctx.arc(x, yc, TOOL_RADIUS, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = i % 2 ? `rgba(255,255,255,${0.28 + rand() * 0.18})` : `rgba(20,22,26,${0.028 + rand() * 0.025})`;
      ctx.stroke();
    }
    ctx.restore();

    // Faint step where one pass meets the next
    ctx.fillStyle = "rgba(20,22,26,0.07)";
    ctx.fillRect(0, yc + band / 2 - 1, w, 1);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(0, yc + band / 2, w, 1);
  }

  // Broad sheen across the plate
  const sheen = ctx.createLinearGradient(0, 0, w, Math.min(h, w));
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.42, "rgba(255,255,255,0.3)");
  sheen.addColorStop(0.55, "rgba(255,255,255,0.04)");
  sheen.addColorStop(1, "rgba(20,22,26,0.04)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
}

export default function MachinedPlate() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let lastKey = "";
    const redraw = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const key = `${w}x${h}`;
      if (!w || !h || key === lastKey) return;
      lastKey = key;
      drawPlate(canvas, w, h);
    };
    // Draw once the section is about a screen away, not during page load
    const ro = new ResizeObserver(redraw);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        redraw();
        ro.observe(host);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ background: BASE }}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
