"use client";

import { useEffect, useState } from "react";
import type { TimeStudy } from "./data";

// The ~80 studies are most of the dataset's weight, so they load in their own chunk the
// first time something asks for them: the viewer nearing the screen, or "Check against".
let pending: Promise<TimeStudy[]> | null = null;

export function loadStudies(): Promise<TimeStudy[]> {
  pending ??= import("@/data/press-brake-time-studies.json").then(
    (mod) => (mod.default as unknown as { studies: TimeStudy[] }).studies
  );
  return pending;
}

// Starts the load once `start` turns true and returns the studies when they arrive
export function useStudies(start: boolean): TimeStudy[] | null {
  const [studies, setStudies] = useState<TimeStudy[] | null>(null);
  useEffect(() => {
    if (!start || studies) return;
    let live = true;
    loadStudies().then((s) => live && setStudies(s));
    return () => {
      live = false;
    };
  }, [start, studies]);
  return studies;
}

// True once the element is within `margin` of the viewport
export function useNearViewport(ref: React.RefObject<Element | null>, margin = "800px"): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: `${margin} 0px ${margin} 0px` }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
