"use client";

import Image from "next/image";
import { Project } from "@/data/projects";

function Tools({ tools }: { tools: string[] }) {
  if (tools.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tools.map((tool) => (
        <span key={tool} className="text-xs font-medium px-2.5 py-1 rounded-sm bg-ink/[0.06] text-ink/75">
          {tool}
        </span>
      ))}
    </div>
  );
}

// `wide` lays the card out sideways, photo on the left, to fill a full row
export default function ProjectCard({
  project,
  onClick,
  wide = false,
}: {
  project: Project;
  onClick: () => void;
  wide?: boolean;
}) {
  const statsOnly = !project.renderImage && !!project.highlights;
  // PNGs are CAD renders on a flat background, framed close to their own 2:1
  // shape so they fill the card; photos sit whole on a dark plate
  const isRender = project.renderImage?.endsWith(".png");
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cut-card group text-left w-full h-full rounded-md overflow-hidden border border-ink/10 bg-cream-raised ${
        wide ? "grid md:grid-cols-[20rem_1fr]" : "flex flex-col"
      }`}
    >
      <div
        className={`relative w-full overflow-hidden ${isRender ? "bg-[#dddcd3]" : "metal-tile"} ${
          statsOnly ? "" : wide ? "aspect-[4/3] md:aspect-auto md:min-h-60" : "aspect-[2/1]"
        }`}
      >
        {project.renderImage ? (
          <Image
            src={project.renderImage}
            alt={project.imageAlt ?? project.title}
            fill
            sizes="(max-width: 768px) 100vw, 560px"
            className={`${isRender || project.imageCover ? "object-cover" : "object-contain"} group-hover:scale-[1.04] transition-transform duration-300`}
            style={project.imageCover ? { objectPosition: project.imageCover } : undefined}
          />
        ) : project.highlights ? (
          // No photo yet: the headline numbers fill the photo's spot
          <dl className="h-full flex flex-col justify-center gap-4 p-6 md:p-8">
            {project.highlights.map((h) => (
              <div key={h.label}>
                <dd className="font-display text-3xl text-white">{h.value}</dd>
                <dt className="text-sm text-off-white/75">{h.label}</dt>
              </div>
            ))}
          </dl>
        ) : (
          // No image yet: the category cut through a piece of the hero plate
          <div className="w-full h-full flex items-center justify-center px-6">
            <span className="cut-text font-display text-4xl md:text-5xl uppercase tracking-[0.06em] text-center">
              {project.categoryLabel}
            </span>
          </div>
        )}
      </div>

      <div className={`flex flex-col gap-3 ${wide ? "p-6 md:p-8 justify-center" : "p-5"}`}>
        <h3 className={`font-display tracking-tight text-ink group-hover:text-accent transition-colors ${wide ? "text-2xl" : "text-lg"}`}>
          {project.title}
        </h3>
        <p className={`text-ink/70 leading-relaxed ${wide ? "" : "text-[0.95rem] line-clamp-3"}`}>
          {wide ? project.description.join(" ") : project.description[0]}
        </p>
        <Tools tools={project.tools} />
      </div>
    </button>
  );
}
