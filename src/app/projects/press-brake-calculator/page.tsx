import type { Metadata } from "next";
import { FileDown, Linkedin } from "lucide-react";
import Footer from "@/components/layout/Footer";
import StudyWorkbench from "@/components/timestudy/StudyWorkbench";
import HowItWorks from "@/components/timestudy/HowItWorks";
import PageNav from "@/components/timestudy/PageNav";
import { HowIRan, Sources } from "@/components/timestudy/StorySections";
import { analysis, meta } from "@/components/timestudy/data";
import { siteConfig } from "@/data/site";

const title = `Press brake job time calculator | ${siteConfig.name}`;
const description =
  "I time-studied press brake jobs during a production engineering internship and turned the data into a calculator that predicts job time. Try it with demo data.";

// The og:image comes from opengraph-image.tsx in this folder
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "article" },
  twitter: { card: "summary_large_image", title, description },
};

// The stat strip; counts come from the dataset
const stats = [
  { value: `~${meta.studyCount}`, label: "time studies" },
  { value: String(meta.machines.length), label: "press brakes" },
  { value: "2", label: "AI agents" },
  { value: `~${Math.round(analysis.meanTotalErrorPct)}%`, label: "average error on total job time (demo data)" },
];

const role = [
  `Ran ~${meta.studyCount} time studies on ${meta.machines.length} press brakes`,
  "Built 2 AI agents in Microsoft Copilot AI Builder",
  "Built the regression model and the calculator",
];
const tools = "Excel, Copilot AI Builder, least squares regression, SPC, lean/5S";

const primary =
  "rounded-md bg-accent px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#184d8f] transition-colors";
const secondary =
  "rounded-md border-2 border-accent px-4 py-2.5 text-center text-sm font-semibold text-accent hover:bg-accent hover:text-white transition-colors";

export default function PressBrakeCalculatorPage() {
  return (
    <main>
      <PageNav />

      {/* Overview: what it is, my part in it, and two ways into the demo, kept short so the
          calculator starts within about a screen and a half */}
      <section id="overview" className="px-6 pt-8 pb-12 md:pt-12 md:pb-14">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-display text-4xl md:text-6xl tracking-tight text-ink">Press brake job time calculator</h1>

          <p className="mt-4 max-w-[70ch] text-lg md:text-xl text-ink/80 leading-relaxed">
            During my production engineering internship I time-studied press brake jobs, then turned that data into a
            calculator that predicts how long a job will take from its material, thickness, number of bends and
            quantity. You can try the calculator and browse every study below.
          </p>
          <p className="mt-3 max-w-[70ch] border-l-4 border-laser/70 pl-3 text-sm italic text-ink/65">
            The data on this page is a synthetic copy of my real studies. It uses the same steps, time ranges and trends
            but none of the company&apos;s actual numbers.
          </p>

          <div className="mt-7 grid gap-4 lg:grid-cols-2 items-stretch">
            <dl className="grid grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end rounded-md border border-ink/15 bg-cream-raised px-4 py-4">
                  <dt className="mt-2 text-sm text-ink/70 leading-snug">{stat.label}</dt>
                  <dd className="hot-number font-display text-4xl leading-none">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-md border border-ink/15 bg-cream-raised px-5 py-4">
              <h2 className="font-display text-2xl text-ink">My role</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
                {role.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink/70">
                <span className="font-semibold text-ink">Tools:</span> {tools}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={siteConfig.resumeHref} target="_blank" rel="noopener noreferrer" className={`${secondary} inline-flex items-center gap-2 !py-1.5`}>
                  <FileDown size={16} aria-hidden />
                  Resume
                </a>
                <a href={siteConfig.linkedinUrl} target="_blank" rel="noopener noreferrer" className={`${secondary} inline-flex items-center gap-2 !py-1.5`}>
                  <Linkedin size={16} aria-hidden />
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-[60ch] text-ink/75">
              Planners at the company now use it to estimate press brake time when routing jobs and building quotes.
            </p>
            <div className="grid grid-cols-2 gap-3 md:flex md:shrink-0">
              <a href="#calculator" className={primary}>
                Try the calculator
              </a>
              <a href="#time-study" className={secondary}>
                Browse the studies
              </a>
            </div>
          </div>
        </div>
      </section>

      <StudyWorkbench />
      <HowIRan />
      <HowItWorks />
      <Sources />
      <Footer />
    </main>
  );
}
