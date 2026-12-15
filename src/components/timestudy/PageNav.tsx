"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/data/site";

// Sticky bar for the calculator page: back to the portfolio, plus a link to every
// section. The link for the section on screen lights up as you scroll.
export const pageSections = [
  { id: "overview", label: "Overview" },
  { id: "calculator", label: "Calculator" },
  { id: "time-study", label: "Study viewer" },
  { id: "spc", label: "SPC" },
  { id: "how-i-ran-them", label: "Time studies" },
  { id: "how-it-works", label: "How it works" },
  { id: "sources", label: "Sources" },
];

// The bar is about 56px tall; the band that counts as "on screen" starts just under it
// and ends 60% of the way down, so a section lights up once its heading is near the top
const BAND_TOP = 80;
const BAND_BOTTOM = 0.4;
const SPY_MARGIN = `-${BAND_TOP}px 0px -${(1 - BAND_BOTTOM) * 100}% 0px`;
const SCROLL_OFFSET = 72;

export default function PageNav() {
  const [active, setActive] = useState("overview");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const inBand = new Set<string>();
    const pick = () => {
      // The last section is short and may never reach the band, so the page bottom selects it
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActive(pageSections[pageSections.length - 1].id);
        return;
      }
      // Two sections can share the band at a boundary; the one covering more of it wins,
      // so a heading just under the bar beats the last few pixels of the section above
      const top = BAND_TOP;
      const bottom = window.innerHeight * BAND_BOTTOM;
      let best: string | null = null;
      let bestCover = 0;
      for (const id of inBand) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        const cover = r ? Math.min(r.bottom, bottom) - Math.max(r.top, top) : 0;
        if (cover > bestCover) [best, bestCover] = [id, cover];
      }
      if (best) setActive(best);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        }
        pick();
      },
      { rootMargin: SPY_MARGIN }
    );
    for (const { id } of pageSections) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    // Re-picks while scrolling: the observer only reports sections entering and leaving the
    // band, not how much of it each covers, and it can't see the bottom of the page
    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), pick()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  // On phones the links scroll sideways; keep the current one in view
  useEffect(() => {
    const ul = list.current;
    const link = ul?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!ul || !link || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: link.offsetLeft - ul.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  return (
    <nav className="metal-strip sticky top-0 z-40 border-b border-black/70 text-off-white shadow-[0_6px_16px_rgba(0,0,0,0.3)]" aria-label="Page sections">
      <div className="px-6">
        <div className="max-w-6xl mx-auto flex items-center gap-6 py-3">
          <Link
            href="/"
            className="shrink-0 font-display text-xl font-bold uppercase tracking-[0.08em] hover:text-accent-bright transition-colors"
          >
            {siteConfig.monogram}
          </Link>

          {/* Scrolls sideways on phones instead of wrapping; the fade hints there's more */}
          <div className="relative flex-1 min-w-0">
            <ul ref={list} className="no-scrollbar flex items-center gap-1 overflow-x-auto text-sm pr-6 md:pr-0">
              {pageSections.map(({ id, label }) => (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    onClick={(e) => jump(e, id)}
                    aria-current={active === id ? "location" : undefined}
                    className={`block rounded-sm px-2.5 py-1.5 whitespace-nowrap transition-colors ${
                      active === id ? "bg-white/10 text-accent-bright" : "text-off-white/75 hover:text-accent-bright"
                    }`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <span className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#1d1f22] to-transparent md:hidden" aria-hidden />
          </div>

          <Link
            href="/#manufacturing"
            className="hidden md:flex shrink-0 items-center gap-2 text-sm text-off-white/80 hover:text-accent-bright transition-colors"
          >
            <ArrowLeft size={16} />
            Back to portfolio
          </Link>
        </div>
      </div>
    </nav>
  );
}
