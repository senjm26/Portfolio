"use client";

import { motion } from "framer-motion";
import Eyebrow from "../ui/Eyebrow";

// Shown in the Manufacturing section at the top of the page
export const manufacturingSkills = [
  "Time Studies",
  "Lean Manufacturing (5S, 8 Wastes)",
  "Process Improvement",
  "Manual Machining",
  "CNC Machining",
  "Mastercam",
  "Fabrication",
  "Carbon Fiber",
  "Welding",
  "3D Printing",
  "Product Development & Launch",
];

// Everything else
const skillGroups = [
  {
    title: "Design & Analysis",
    skills: ["SolidWorks", "Siemens NX", "GD&T", "SolidWorks Simulation", "Ansys Mechanical", "Star-CCM+", "Simcenter HEEDS"],
  },
  {
    title: "Technical Tools",
    skills: ["Microsoft Copilot AI Builder", "Python", "Microsoft Office", "Google Workspace"],
  },
  {
    title: "Professional",
    skills: ["Leadership", "Public Speaking", "Communication", "Teamwork", "Customer Service"],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="relative py-20 px-6 bg-cream text-ink">
      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Skills</Eyebrow>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-md border border-ink/10 p-6 bg-cream-raised"
            >
              <h3 className="font-display text-xl text-ink">{group.title}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-sm text-[0.95rem] font-medium bg-ink/[0.06] text-ink/80"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
