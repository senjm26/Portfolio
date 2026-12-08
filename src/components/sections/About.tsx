"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Eyebrow from "../ui/Eyebrow";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6 },
};

// Filled arrowhead for a dimension line, pointing the given way
function Arrow({ dir, className }: { dir: "left" | "right" | "up" | "down"; className: string }) {
  const rotate = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg width="9" height="6" viewBox="0 0 9 6" className={`absolute ${className}`} style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M9 3 L0 0 L0 6 Z" fill="currentColor" />
    </svg>
  );
}

// The portrait's size as it would be dimensioned on the drawing: true size, so
// the drawn size times the 1:3 detail scale. 448 px on desktop, 320 px on phones.
function TrueSize() {
  return (
    <>
      <span className="md:hidden">254.0</span>
      <span className="hidden md:inline">355.6</span>
    </>
  );
}

export default function About() {
  return (
    <section
      id="about"
      className="relative py-20 px-6 bg-cream text-ink"
    >
      <div className="relative max-w-6xl mx-auto">
        <motion.div {...fadeUp}>
          <Eyebrow>About</Eyebrow>
        </motion.div>

        <div className="mt-16 grid md:grid-cols-2 gap-16 items-start">
          {/* Portrait, drawn as a detail view with its overall dimensions */}
          <motion.div
            {...fadeUp}
            className="flex flex-col items-center md:items-start"
          >
            <div className="relative w-80 h-80 md:w-[28rem] md:h-[28rem]">
              {/* Width, dimensioned above */}
              <div aria-hidden className="absolute -top-9 inset-x-0 h-9 text-ink/55">
                <span className="absolute left-0 top-1 bottom-0 w-px bg-current" />
                <span className="absolute right-0 top-1 bottom-0 w-px bg-current" />
                <span className="absolute inset-x-0 top-3.5 h-px bg-current" />
                <Arrow dir="left" className="left-0 top-[11px]" />
                <Arrow dir="right" className="right-0 top-[11px]" />
                <span className="absolute left-1/2 -top-0.5 -translate-x-1/2 bg-cream px-1.5 font-mono text-[11px] tabular-nums">
                  <TrueSize />
                </span>
              </div>
              {/* Height, dimensioned to the right where there's room for it */}
              <div aria-hidden className="hidden md:block absolute -right-11 inset-y-0 w-11 text-ink/55">
                <span className="absolute top-0 left-0 right-1 h-px bg-current" />
                <span className="absolute bottom-0 left-0 right-1 h-px bg-current" />
                <span className="absolute inset-y-0 right-3.5 w-px bg-current" />
                <Arrow dir="up" className="right-[11px] top-[1px]" />
                <Arrow dir="down" className="right-[11px] bottom-[1px]" />
                <span className="absolute top-1/2 right-3.5 translate-x-1/2 -translate-y-1/2 -rotate-90 bg-cream px-1.5 font-mono text-[11px] tabular-nums">
                  <TrueSize />
                </span>
              </div>

              <div className="absolute inset-0 overflow-hidden border-[1.5px] border-ink/60">
                <Image
                  src="/images/portrait1.jpg"
                  alt="Jay Sen"
                  fill
                  sizes="(min-width: 768px) 448px, 320px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* View label, as it sits under a detail view */}
            <div className="mt-5 w-80 md:w-[28rem] text-center font-mono text-ink/70">
              <p className="text-sm tracking-[0.2em] underline underline-offset-4 decoration-1">DETAIL A</p>
              <p className="mt-1 text-[11px] tracking-[0.2em] text-ink/55">SCALE 1 : 3</p>
            </div>
          </motion.div>

          {/* Bio */}
          <motion.div {...fadeUp} className="max-w-xl">
            <p className="text-lg leading-relaxed text-ink/80">
              I am a mechanical engineering student who enjoys solving
              real world problems through design, testing, and building.
              Whether it is a personal project or a team build, I like
              turning ideas into feasible, purposeful solutions. My focus
              areas are CAD design, finite element analysis and simulation,
              and manufacturing, and I am especially interested in seeing a
              design through to a real, manufactured product.
            </p>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              I recently completed a Production Engineering Internship at
              Cleaveland/Price Inc., where I ran 180+ time studies and built
              tools and templates to standardize data collection across the
              shop floor. I am continuing to grow as an engineer and leader
              through Rensselaer Motorsport (FSAE), where I lead a 5-person
              aerodynamics sub-team developing a multi-element wing design,
              and through my role as Director of IT at Sen Engineering
              Solutions.
            </p>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              Outside of studies and professional work, I study the cello,
              work out at the gym, and try to learn something new every day,
              whether it is photography, web design, marketing,
              or another new skill.
            </p>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
