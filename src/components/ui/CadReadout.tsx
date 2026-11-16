"use client";

import { useEffect, useRef } from "react";

// CAD-style status bar in the corner of the screen: the section under the cursor
// and the cursor's X/Y within it in millimetres (CSS px at 96 dpi), the way a
// sketch shows pointer coordinates. Desktop only, and hidden over the hero and
// footer. Writes straight to the DOM, so moving the mouse never re-renders React.

const MM_PER_PX = 25.4 / 96;
const LABELS: Record<string, string> = {
  about: "ABOUT",
  portfolio: "PORTFOLIO",
  experience: "EXPERIENCE",
  education: "EDUCATION",
  extracurriculars: "BEYOND ENG.",
  contact: "CONTACT",
};

export default function CadReadout() {
  const boxRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const xRef = useRef<HTMLSpanElement>(null);
  const yRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
    const box = boxRef.current;
    if (!box) return;

    let raf = 0;
    let px = 0;
    let py = 0;
    const update = () => {
      raf = 0;
      const section = document.elementFromPoint(px, py)?.closest("section");
      const label = section?.id ? LABELS[section.id] : undefined;
      if (!section || !label) {
        box.style.opacity = "0";
        return;
      }
      const r = section.getBoundingClientRect();
      nameRef.current!.textContent = label;
      xRef.current!.textContent = ((px - r.left) * MM_PER_PX).toFixed(2);
      yRef.current!.textContent = ((py - r.top) * MM_PER_PX).toFixed(2);
      box.style.opacity = "1";
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onLeave = () => {
      box.style.opacity = "0";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden
      style={{ opacity: 0 }}
      className="hidden lg:flex pointer-events-none fixed bottom-4 left-4 z-40 items-center gap-4 rounded-sm border border-white/10 bg-charcoal/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-off-white/80 tabular-nums backdrop-blur-sm transition-opacity duration-200"
    >
      <span ref={nameRef} className="text-[#4c9dff]" />
      <span>
        X <span ref={xRef} className="inline-block w-[6ch] text-right text-off-white" />
      </span>
      <span>
        Y <span ref={yRef} className="inline-block w-[7ch] text-right text-off-white" />
      </span>
      <span className="text-off-white/50">MM</span>
    </div>
  );
}
