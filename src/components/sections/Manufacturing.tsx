"use client";

import { motion } from "framer-motion";
import Eyebrow from "../ui/Eyebrow";
import WeldTimeline from "../ui/WeldTimeline";
import { RoleCard, engineeringRoles } from "./Experience";
import { manufacturingSkills } from "./Skills";
import { ManufacturingProjects } from "../projects/ProjectGrid";

// Everything a manufacturing recruiter is looking for, in one section right under
// the hero: the featured calculator, where I've worked, what I've built, and the skills behind it
export default function Manufacturing({ showcase }: { showcase?: React.ReactNode }) {
  return (
    <section id="manufacturing" className="relative py-20 px-6 bg-cream text-ink">
      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Manufacturing & Production</Eyebrow>
          <p className="mt-4 max-w-2xl text-lg text-ink/70">
            My shop-floor work, the things I&apos;ve built, and the crews I&apos;ve led, all in one place.
          </p>
        </motion.div>

        {/* The time-study calculator leads: it's the strongest piece of work and it runs right here */}
        {showcase && <div className="mt-10">{showcase}</div>}

        <h3 className="mt-14 font-display text-xl md:text-2xl text-ink">Experience</h3>
        <WeldTimeline className="space-y-8 mt-6">
          {engineeringRoles.map((exp, idx) => (
            <RoleCard key={exp.title} exp={exp} idx={idx} onTimeline />
          ))}
        </WeldTimeline>

        <h3 id="projects" className="mt-16 scroll-mt-28 font-display text-xl md:text-2xl text-ink">Projects</h3>
        <div className="mt-6">
          <ManufacturingProjects />
        </div>

        <h3 className="mt-16 font-display text-xl md:text-2xl text-ink">Skills</h3>
        <div className="mt-6 flex flex-wrap gap-2">
          {manufacturingSkills.map((skill) => (
            <span key={skill} className="px-3 py-1.5 rounded-sm text-[0.95rem] font-medium bg-accent text-white">
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
