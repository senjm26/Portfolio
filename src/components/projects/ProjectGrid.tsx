"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Project, projects } from "@/data/projects";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import Eyebrow from "../ui/Eyebrow";

// The open project lives in the URL (#project-<id>), so a link to the site can
// open straight onto one project
const HASH_PREFIX = "#project-";
const subscribeToHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash;
const readServerHash = () => "";

function setOpenIndex(index: number | null) {
  const url = index === null ? window.location.pathname + window.location.search : HASH_PREFIX + projects[index].id;
  window.history.replaceState(null, "", url);
  // replaceState doesn't announce itself, so tell the subscription above
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

// Opens a project's popup from anywhere on the page
const openProject = (project: Project) => setOpenIndex(projects.indexOf(project));

// Manufacturing projects sit in the Manufacturing section at the top of the page
// (Manufacturing.tsx), one full-width card each; this section has the rest
const manufacturing = projects.filter((p) => p.category === "manufacturing");
const designAndAnalysis = projects.filter((p) => p.category !== "manufacturing");

// The featured project is shown by the calculator showcase at the top of the
// Manufacturing section, so the list below it leaves it out
const manufacturingList = manufacturing.filter((p) => !p.featured);

export function ManufacturingProjects() {
  return (
    <div className="grid gap-6">
      {manufacturingList.map((project, i) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
        >
          <ProjectCard project={project} wide onClick={() => openProject(project)} />
        </motion.div>
      ))}
    </div>
  );
}

export default function ProjectGrid() {
  const hash = useSyncExternalStore(subscribeToHash, readHash, readServerHash);
  const found = hash.startsWith(HASH_PREFIX) ? projects.findIndex((p) => p.id === hash.slice(HASH_PREFIX.length)) : -1;
  const openIndex = found >= 0 ? found : null;

  return (
    <section
      id="portfolio"
      className="relative py-20 px-6 bg-cream text-ink"
    >
      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Design & Analysis Projects</Eyebrow>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {designAndAnalysis.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
            >
              <ProjectCard project={project} onClick={() => openProject(project)} />
            </motion.div>
          ))}
        </div>
      </div>

      {openIndex !== null && (
        <ProjectModal
          project={projects[openIndex]}
          onClose={() => setOpenIndex(null)}
          onPrev={() =>
            setOpenIndex((openIndex - 1 + projects.length) % projects.length)
          }
          onNext={() => setOpenIndex((openIndex + 1) % projects.length)}
        />
      )}
    </section>
  );
}
