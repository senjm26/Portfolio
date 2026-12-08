import Link from "next/link";
import MiniCalculator from "./MiniCalculator";
import { meta, model } from "../timestudy/data";
import { projects } from "@/data/projects";

// The lead piece of the Manufacturing section: the time-study internship and the
// calculator it produced, with a working copy of the calculator right on the page.
// A server component, so only the fitted model reaches the browser, not the dataset.

const project = projects.find((p) => p.id === "time-study-calculators")!;
// Only what the mini calculator needs from the model
const miniModel = { setupSeconds: model.setupSeconds, secondsPerPart: model.secondsPerPart, cleanupSeconds: model.cleanupSeconds };

export default function CalculatorShowcase() {
  return (
    <div id="job-time-calculator" className="scroll-mt-24 relative overflow-hidden rounded-lg text-off-white">
      <div className="metal-plate absolute inset-0" style={{ filter: "brightness(0.55)" }} aria-hidden />
      <div className="absolute inset-0 bg-charcoal/40" aria-hidden />

      <div className="relative grid gap-8 p-5 sm:p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12 items-center">
        <div>
          <p className="text-sm font-semibold text-accent-bright">Featured project, {project.timeframe}</p>
          <h3 className="mt-2 font-display text-3xl md:text-4xl leading-tight tracking-tight text-white">
            I turned 180+ shop-floor time studies into a working job time calculator
          </h3>
          <p className="mt-4 max-w-[60ch] text-off-white/85 leading-relaxed">
            As a production engineering intern I timed press brakes, saws, CNC mills, lathes and assembly, then built
            calculators that replaced judgment-based estimates for routing and quoting. The press brake version is live
            on this site, rebuilt on synthetic data.
          </p>

          {project.highlights && (
            <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {project.highlights.map((h) => (
                <div key={h.label} className="rounded-md border border-white/15 border-t-2 border-t-accent-bright bg-black/35 px-4 py-3">
                  <dd className="font-display text-3xl text-white">{h.value}</dd>
                  <dt className="mt-0.5 text-xs text-off-white/75 leading-snug">{h.label}</dt>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
            <Link
              href={project.page!}
              className="rounded-md bg-laser px-6 py-3 text-center text-base font-semibold text-charcoal shadow-[0_0_24px_rgba(255,122,46,0.45)] hover:bg-[#ff8f4f] transition-colors"
            >
              Open the full calculator
            </Link>
            <a
              href={`#project-${project.id}`}
              className="rounded-md border border-white/30 px-6 py-3 text-center text-base font-semibold text-white hover:border-accent-bright hover:text-accent-bright transition-colors"
            >
              Read the project
            </a>
          </div>
          <p className="mt-3 text-sm text-off-white/60">
            The full page has all {meta.studyCount} press brake studies, the weights, and how I fitted them.
          </p>
        </div>

        <MiniCalculator model={miniModel} thicknesses={meta.thicknessesIn} />
      </div>
    </div>
  );
}
