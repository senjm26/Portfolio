"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

// A page section with the site's heading. Collapsible sections render open (desktop
// default) and fold shut on phones after load, so a skim on mobile stays short.

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-4 font-display text-3xl md:text-4xl tracking-tight text-ink">
      <span className="laser-bar w-10 h-1 shrink-0 rounded-full" aria-hidden />
      {children}
    </h2>
  );
}

export default function Section({
  id,
  title,
  collapsible = false,
  children,
}: {
  id: string;
  title: string;
  collapsible?: boolean;
  children: React.ReactNode;
}) {
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (details.current && window.matchMedia("(max-width: 767px)").matches) details.current.open = false;
  }, []);

  const body = <div className="mt-6 space-y-5 text-ink/75 leading-relaxed">{children}</div>;

  return (
    <section id={id} className="px-6 py-14 md:py-16 border-t border-ink/10">
      <div className="max-w-6xl mx-auto">
        {collapsible ? (
          <details ref={details} open className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
              <Heading>{title}</Heading>
              <span className="flex items-center gap-1 text-sm text-ink/55">
                <span className="hidden sm:inline sm:group-open:hidden">Show</span>
                <span className="hidden sm:group-open:inline">Hide</span>
                <ChevronDown size={20} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </span>
            </summary>
            {body}
          </details>
        ) : (
          <>
            <Heading>{title}</Heading>
            {body}
          </>
        )}
      </div>
    </section>
  );
}

// Depth for anyone who wants it: a heading and a one-line summary always show, the rest
// sits behind "Show details", closed by default
export function Details({ title, summary, children }: { title: string; summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="pt-6">
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      <p className="mt-2 max-w-[70ch]">{summary}</p>
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Show details</span>
          <span className="hidden group-open:inline">Hide details</span>
          <ChevronDown size={16} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
        </summary>
        <div className="mt-4 space-y-4">{children}</div>
      </details>
    </div>
  );
}

// Prose column: ~70 characters a line
export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="max-w-[70ch] space-y-4">{children}</div>;
}

// Text beside its table, chart or diagram on wide screens; stacked on phones
export function Split({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-start">{children}</div>;
}
