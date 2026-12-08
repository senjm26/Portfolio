"use client";

import { motion } from "framer-motion";
import Eyebrow from "../ui/Eyebrow";

export interface Role {
  title: string;
  org: string;
  date: string;
  location: string;
  /** One line a recruiter can read in place of the bullets */
  summary?: string;
  bullets: string[];
  tags: string[];
  /** Matching project write-up */
  project?: string;
  /** A live demo of the work */
  demo?: { href: string; label: string };
}

// Manufacturing and engineering roles, shown in the Manufacturing section at the top
export const engineeringRoles: Role[] = [
  {
    title: "Production Engineering Intern",
    org: "Cleaveland/Price Inc.",
    date: "May 2026 – Aug 2026",
    location: "Trafford, PA",
    summary: "Ran 180+ time studies on the shop floor and built 2 job time calculators that replaced judgment-based estimates.",
    bullets: [
      "Conducted 180+ time studies across press brakes, saws, CNC mills, CNC lathes, and cabinet assembly, timing 30+ operators and breaking each job into setup, per-part run time, and cleanup to capture cycle times and process variables",
      "Audited standard job times against actual time to flag discrepancies, surfacing opportunities for process improvement and part cost savings",
      "Built two job time calculators that estimate production time from part characteristics and process parameters, replacing judgment-based estimates to support more reliable routing and quoting",
      "Developed two AI agents in Microsoft Copilot AI Builder to standardize individual time-study files into one dataset and run trend analysis linking part and process variables (material, thickness) to job time",
      "Documented shop-floor inefficiencies and operator feedback that fed facility planning for a new building and shop floor layout decisions",
      "Applied lean manufacturing principles including 5S and the 8 wastes",
    ],
    tags: ["Time Studies", "Lean Manufacturing", "Process Improvement", "Automation"],
    project: "time-study-calculators",
    demo: { href: "/projects/press-brake-calculator", label: "Try the calculator" },
  },
  {
    title: "Full Member",
    org: "Rensselaer Motorsport (FSAE)",
    date: "Aug 2025 – Present",
    location: "Troy, NY",
    summary: "Machining and fabricating parts for the car, and leading the 5-person aerodynamics sub-team.",
    bullets: [
      "Machined chassis jigs and fabricated suspension components and carbon fiber aero components",
      "Leading a 5-person aerodynamics sub-team working to optimize a multi-element wing design",
      "Conducted Finite Element Analysis on rear wing truss using SolidWorks Simulation, improving Factor of Safety by 1.4",
      "Served as race marshal, monitoring track conditions and clearing debris to protect drivers and team members",
    ],
    tags: ["Machining", "Fabrication", "Carbon Fiber", "SolidWorks", "FEA"],
  },
];

// Everything else, in its own section further down
const otherExperience: Role[] = [
  {
    title: "Director of IT",
    org: "Sen Engineering Solutions",
    date: "Jun 2024 – Present",
    location: "Pittsburgh, PA",
    bullets: [
      "Participated in contract and planning discussions with manufacturers and customers",
      "Built and launched a fully dynamic Next.js website to repair site functionality and modernize brand identity (sentransformer.com)",
      "Diagnosed and resolved hardware and software issues regarding computers, security systems, and online meetings",
    ],
    tags: ["Next.js", "IT Systems", "Leadership"],
  },
  {
    title: "Dining Room Server",
    org: "Juniper Communities",
    date: "Feb 2024 – Aug 2025",
    location: "Monroeville, PA",
    bullets: [
      "Delivered meals to 60+ residents promptly and accurately according to dietary restrictions and resident preferences",
      "Fostered a compassionate, positive, and respectful environment for residents during meal times",
      "Maintained a clean and organized dining room following health and safety protocols",
      "Communicated regularly with nursing staff to address resident needs or concerns",
      "Conducted table setup, food prep, and kitchen support",
    ],
    tags: ["Customer Service", "Teamwork", "Communication"],
  },
];


// `onTimeline` leaves room on the left for the weld bead running down beside the cards
export function RoleCard({ exp, idx, onTimeline = false }: { exp: Role; idx: number; onTimeline?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: idx * 0.1 }}
      className={onTimeline ? "relative pl-8 md:pl-16" : "relative"}
    >
      <div className="border border-ink/10 rounded-md p-5 md:p-8 bg-cream-raised">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 md:gap-8">
          <h3 className="font-display text-xl md:text-2xl text-ink">{exp.title}</h3>
          <p className="text-ink/70 md:whitespace-nowrap">{exp.date}</p>
        </div>
        <p className="mt-1 text-lg text-ink/80">
          {exp.org}
          <span className="text-ink/55">, {exp.location}</span>
        </p>

        {exp.summary && (
          <p className="mt-5 border-l-4 border-accent pl-4 text-lg font-medium leading-snug text-ink">{exp.summary}</p>
        )}

        <ul className="mt-5 space-y-2.5">
          {exp.bullets.map((point, i) => (
            <li key={`${exp.title}-bullet-${i}`} className="flex items-start gap-3 leading-relaxed text-ink/75">
              <span className="mt-2.5 h-1.5 w-1.5 bg-accent shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {exp.tags.map((tag) => (
            <span key={tag} className="text-xs font-medium px-2.5 py-1 rounded-sm bg-ink/[0.06] text-ink/75">
              {tag}
            </span>
          ))}
          {(exp.project || exp.demo) && (
            <span className="ml-auto flex flex-wrap items-center gap-4">
              {exp.project && (
                <a
                  href={`#project-${exp.project}`}
                  className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
                >
                  See the project
                </a>
              )}
              {exp.demo && (
                <a
                  href={exp.demo.href}
                  className="rounded-md bg-laser px-3.5 py-1.5 text-sm font-semibold text-charcoal hover:bg-[#ff8f4f] transition-colors"
                >
                  {exp.demo.label}
                </a>
              )}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function ExperienceSection() {
  return (
    <section id="experience" className="relative bg-cream text-ink py-20 px-6">
      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>More Experience</Eyebrow>
        </motion.div>

        <div className="space-y-8 mt-12">
          {otherExperience.map((exp, idx) => (
            <RoleCard key={exp.title} exp={exp} idx={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
