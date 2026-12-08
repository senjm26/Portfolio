"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/data/site";

// Sticky bar for the calculator page: back to the portfolio, plus a link to every
// section. The link for the section on screen lights up as you scroll.
export const pageSections = [
  { id: "overview", label: "Overview" },
  { id: "how-i-ran-them", label: "Time studies" },
  { id: "how-it-works", label: "How it works" },
  { id: "calculator", label: "Calculator" },
  { id: "time-study", label: "Study viewer" },
  { id: "sources", label: "Sources" },
];

export default function PageNav() {
  const [active, setActive] = useState("overview");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // Current = the last section whose top has passed a line just under the bar. The
    // last section is short and may never reach that line, so the page bottom selects it.
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = pageSections[0].id;
      for (const { id } of pageSections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      setActive(atBottom ? pageSections[pageSections.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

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
