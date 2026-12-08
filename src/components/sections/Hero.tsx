"use client";

import { Linkedin, FileDown } from "lucide-react";
import { TypeAnimation } from "react-type-animation";
import { siteConfig } from "@/data/site";
import LaserCutText, { NAME_CUT_MS } from "../ui/LaserCutText";
import LaserCutButton from "../ui/LaserCutButton";

// Three facts a recruiter hiring for manufacturing should see before scrolling,
// each linking to the detail
const proof = [
  { value: "Intern", label: "Production engineering at Cleaveland/Price", href: "#manufacturing" },
  { value: "180+", label: "Time studies, turned into a working calculator", href: "#job-time-calculator" },
  { value: "FSAE", label: "Machining jigs and fabricating parts", href: "#manufacturing" },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center text-off-white overflow-hidden">
      {/* Brushed aluminum background */}
      <div className="metal-plate absolute inset-0 z-0" style={{ filter: "brightness(0.7)" }} />

      {/* Light catching the brushed grain as it slides across the plate */}
      <div aria-hidden className="plate-sheen absolute inset-0 z-0" />

      {/* Vignette so the plate reads as a lit sheet on the cutting bed */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.55)_100%)]" />

      {/* Center content */}
      <div className="relative z-10 text-center px-6 pt-24 pb-28 max-w-5xl">
        {/* Name laser-cut through the plate */}
        <h1 className="sr-only">{siteConfig.name}</h1>
        <LaserCutText />

        {/* Visible from the first paint with the longest phrase server-rendered: the
            browser counts the largest text it has painted as the page's main content,
            and skips text painted at zero opacity, so a fade-in or a later, longer
            phrase would push that measurement out to whenever it got typed */}
        <div className="mt-6">
          <TypeAnimation
            sequence={[
              "Production Engineering...",
              2000,
              "Machining...",
              2000,
              "Fabrication...",
              2000,
              "Process Improvement...",
              2000,
              "Mechanical Design...",
              2000,
            ]}
            preRenderFirstString
            wrapper="span"
            speed={45}
            deletionSpeed={35}
            repeat={Infinity}
            cursor={true}
            className="laser-text font-mono font-semibold text-xl md:text-3xl tracking-wide"
          />
        </div>

        {/* Who this is and what they're after, for a reader with thirty seconds */}
        <p className="mt-6 text-base md:text-xl leading-relaxed text-off-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
          {siteConfig.discipline}, {siteConfig.school}
          <br />
          <span className="font-semibold text-white">{siteConfig.seeking}</span>
        </p>

        {/* Buttons cut by the same laser, right after the name */}
        <div className="mt-10 flex justify-center gap-4 flex-wrap">
          <LaserCutButton href={siteConfig.resumeHref} icon={<FileDown size={16} />} delay={NAME_CUT_MS}>
            Resume
          </LaserCutButton>
          <LaserCutButton href={siteConfig.linkedinUrl} icon={<Linkedin size={16} />} delay={NAME_CUT_MS + 420}>
            LinkedIn
          </LaserCutButton>
        </div>

        <ul className="mt-12 grid gap-3 sm:grid-cols-3 text-left">
          {proof.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="group block h-full rounded-md border border-white/15 border-t-2 border-t-accent-bright bg-black/35 px-5 py-4 backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-black/50"
              >
                <span className="block font-display text-3xl text-white group-hover:text-accent-bright transition-colors">{item.value}</span>
                <span className="mt-1 block text-sm leading-snug text-off-white/85">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom fade into the light section below */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-b from-transparent to-cream z-20" />
    </section>
  );
}
