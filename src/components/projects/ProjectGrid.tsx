"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { projects } from "@/data/projects";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import Eyebrow from "../ui/Eyebrow";
import WindTunnel from "../ui/WindTunnel";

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

export default function ProjectGrid() {
  const hash = useSyncExternalStore(subscribeToHash, readHash, readServerHash);
  const found = hash.startsWith(HASH_PREFIX) ? projects.findIndex((p) => p.id === hash.slice(HASH_PREFIX.length)) : -1;
  const openIndex = found >= 0 ? found : null;

  return (
    <section
      id="portfolio"
      className="relative py-32 px-6 bg-cream text-ink"
    >
      {/* Air flows through the section and around each card */}
      <div className="absolute inset-0">
        <WindTunnel className="block w-full h-full" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <motion.div
          data-flow-obstacle
          className="w-fit"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Engineering Portfolio</Eyebrow>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              data-flow-obstacle
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
            >
              <ProjectCard project={project} onClick={() => setOpenIndex(i)} />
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
