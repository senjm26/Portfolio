import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import StudyWorkbench from "@/components/timestudy/StudyWorkbench";
import HowItWorks from "@/components/timestudy/HowItWorks";
import PageNav from "@/components/timestudy/PageNav";
import { HowIRan, Sources } from "@/components/timestudy/StorySections";
import { meanTotalErrorPct, meta } from "@/components/timestudy/data";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `Press Brake Job Time Calculator | ${siteConfig.name}`,
  description:
    "Interactive demo of the press brake time studies and job time calculator built during a production engineering internship.",
};

// The stat strip; counts come from the dataset
const stats = [
  { value: `~${meta.studyCount}`, label: "time studies" },
  { value: String(meta.machines.length), label: "press brakes" },
  { value: "2", label: "AI agents" },
  { value: `~${Math.round(meanTotalErrorPct)}%`, label: "average error on total job time (demo data)" },
];

export default function PressBrakeCalculatorPage() {
  return (
    <main>
      <PageNav />

      {/* Overview: what it is and how the company uses it on the left, the numbers and a
          way into the demo on the right */}
      <section id="overview" className="px-6 pt-10 pb-14 md:pt-14 md:pb-16">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-display text-4xl md:text-6xl tracking-tight text-ink">Press brake job time calculator</h1>

          <p className="mt-5 max-w-[70ch] text-lg md:text-xl text-ink/80 leading-relaxed">
            During my production engineering internship I time-studied press brake jobs, then turned that data into a
            calculator that predicts how long a job will take from its material, thickness, number of bends and
            quantity.
          </p>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14 items-start">
            <div className="max-w-[70ch]">
              <h2 className="font-display text-2xl text-ink">How the company uses it</h2>
              <div className="mt-3 space-y-4 text-ink/75 leading-relaxed">
                <p>
                  Planners use it to estimate time when routing jobs and assigning them to machines, and to build cost
                  estimates for quotes. The estimates are more accurate than the old ones, so the company is less
                  likely to lose money on a job or overcharge a customer.
                </p>
                <p>
                  It also gives a baseline for what should be happening on the floor. If a job comes back much slower
                  than predicted, something else is causing the delay, and that&apos;s worth going out to look at.
                </p>
              </div>
            </div>

            <aside className="order-first lg:order-none space-y-4">
              <dl className="grid grid-cols-2 gap-3">
                {stats.map((stat) => (
                  <div key={stat.label} className="rounded-md border border-ink/15 bg-cream-raised px-4 py-4">
                    <dd className="hot-number font-display text-4xl leading-none">{stat.value}</dd>
                    <dt className="mt-2 text-sm text-ink/70 leading-snug">{stat.label}</dt>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="#calculator"
                  className="rounded-md bg-accent px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#184d8f] transition-colors"
                >
                  Try the calculator
                </a>
                <a
                  href="#time-study"
                  className="rounded-md border-2 border-accent px-4 py-2.5 text-center text-sm font-semibold text-accent hover:bg-accent hover:text-white transition-colors"
                >
                  Browse the studies
                </a>
              </div>
              <p className="text-sm italic text-ink/60">
                The data on this page is a synthetic copy of my real studies. It uses the same steps, time ranges and
                trends but none of the company&apos;s actual numbers.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <HowIRan />
      <HowItWorks />
      <StudyWorkbench />
      <Sources />
      <Footer />
    </main>
  );
}
