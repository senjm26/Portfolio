import Section, { Prose, Split } from "./Section";
import { MATERIALS } from "@/lib/jobTime";
import { meta } from "./data";

// The write-up sections and the bodies HowItWorks pulls in. Text follows the page copy; counts and
// material properties are read from the JSON.

const num = "font-mono tabular-nums";

export function HowIRan() {
  const phases = [
    {
      phase: "Setup",
      when: "once per job",
      steps:
        "Get work order, start job, remove punch and die, install punch and die, adjust light curtain, adjust back gauge, make first part, inspect first part, QC first part inspection",
    },
    { phase: "Run", when: "every part", steps: "Get material, align and run the ram once per bend, inspect, place in bin" },
    { phase: "Cleanup", when: "once per job", steps: "Sign off job, clean machine and work area" },
  ];

  return (
    <Section id="how-i-ran-them" title="How I ran the time studies">
      <Split>
        <Prose>
          <p>
            I did about {meta.studyCount} studies across {meta.machines.length} press brakes, timing each job and
            recording the data as it happened. The first time I worked with an operator, I asked them to talk me
            through a job. That&apos;s how I built the study template and learned the process. It also gave us time to
            get comfortable with each other, which mattered, because nobody likes being watched while they work.
          </p>
          <p>
            While timing, I asked questions and wrote down anything unusual: hunting for tooling, parts that came off
            the brake at the wrong angle, scrap, waiting on QC. Real delays like meetings or a wrong drawing went in a
            separate log and stayed out of the standard time. That way the floor team could see where time was going
            without those delays skewing the numbers.
          </p>
        </Prose>

        <div>
          <p>Every job breaks into three phases:</p>
          {/* Stacked rows rather than a table, so it reads on a phone without squeezing */}
          <ol className="mt-3 rounded-md border border-ink/15 bg-cream-raised divide-y divide-ink/10">
            {phases.map((p) => (
              <li key={p.phase} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <p>
                  <span className="font-semibold text-ink">{p.phase}</span>
                  <span className="block text-xs text-ink/55">{p.when}</span>
                </p>
                <p className="text-sm text-ink/80">{p.steps}</p>
              </li>
            ))}
          </ol>
          <PressBrakeDiagram />
        </div>
      </Split>
    </Section>
  );
}

// Side view of a press brake, numbered where the timed steps happen. Labels sit in a
// list beside the drawing so they stay readable at phone width.
function PressBrakeDiagram() {
  const parts = [
    { name: "Ram", steps: "Run ram, once per bend" },
    { name: "Punch and die", steps: "Remove punch and die, bring in and install punch and die" },
    { name: "Back gauge", steps: "Adjust back gauge; the part is aligned against it for every bend" },
    { name: "Light curtain", steps: "Adjust light curtain; it stops the ram if a hand crosses it" },
  ];
  const marker = (n: number, x: number, y: number) => (
    <g key={n}>
      <circle cx={x} cy={y} r={11} fill="#15171a" />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={13} fontWeight={700} fill="#fafbfc">
        {n}
      </text>
    </g>
  );

  return (
    <figure className="mt-6 grid gap-4 rounded-md border border-ink/15 bg-cream-raised p-4 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center">
      <svg viewBox="0 0 320 250" className="w-full max-w-60 mx-auto" role="img" aria-labelledby="press-brake-title">
        <title id="press-brake-title">Side view of a press brake: ram and punch above, die on the bed, back gauge behind, light curtain in front</title>
        {/* Frame */}
        <rect x="60" y="20" width="200" height="16" rx="3" fill="#15171a" fillOpacity="0.2" />
        <rect x="60" y="200" width="200" height="34" rx="3" fill="#15171a" fillOpacity="0.2" />
        {/* Ram and punch */}
        <rect x="100" y="40" width="120" height="50" rx="3" fill="#15171a" fillOpacity="0.45" />
        <path d="M145,90 H175 L160,150 Z" fill="#1f5fae" />
        {/* Sheet on the die, against the back gauge */}
        <rect x="85" y="152" width="161" height="5" fill="#15171a" fillOpacity="0.75" />
        {/* Die with its V */}
        <path d="M128,160 H192 V200 H128 Z M146,160 L160,178 L174,160 Z" fill="#1f5fae" fillRule="evenodd" />
        {/* Back gauge finger on its rail */}
        <rect x="246" y="138" width="8" height="26" fill="#15171a" fillOpacity="0.75" />
        <rect x="236" y="164" width="40" height="6" fill="#15171a" fillOpacity="0.35" />
        {/* Light curtain in front of the operator */}
        <line x1="40" y1="40" x2="40" y2="200" stroke="#ff7a2e" strokeWidth="3" strokeDasharray="6 5" />
        {marker(1, 236, 64)}
        {marker(2, 210, 182)}
        {marker(3, 282, 136)}
        {marker(4, 24, 120)}
      </svg>
      <ol className="space-y-2 text-sm">
        {parts.map((p, i) => (
          <li key={p.name} className="grid grid-cols-[1.5rem_1fr] gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-cream-raised" aria-hidden>
              {i + 1}
            </span>
            <span>
              <span className="font-semibold text-ink">{p.name}:</span> <span className="text-ink/75">{p.steps}</span>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function AgentsBody() {
  const flow = ["One Excel file per job", "Agent 1 merges them", "Agent 2 finds trends", "Calculator weights"];
  return (
    <Split>
      <Prose>
        <p>
          I built both in Microsoft Copilot AI Builder. The first one merged every job&apos;s Excel file into one master
          spreadsheet in a single format. The second one searched that spreadsheet for trends between the job inputs
          and time, and those trends became the weights in the calculator.
        </p>
      </Prose>
      {/* The same pipeline as a flow a skimmer can read in one glance */}
      <ol className="flex flex-col gap-2 text-sm">
        {flow.map((step, i) => (
          <li key={step} className="flex flex-col gap-2">
            <span className="flex items-center gap-3 rounded-md border border-accent/30 bg-accent/[0.06] px-3 py-2.5 font-semibold text-ink">
              <span className={`${num} text-xs text-accent`}>{i + 1}</span>
              {step}
            </span>
            {i < flow.length - 1 && <span className="laser-bar h-3 w-0.5 ml-5" aria-hidden />}
          </li>
        ))}
      </ol>
    </Split>
  );
}

export function MaterialBody() {
  const props = meta.materialProperties;
  const notes = meta.materialPropertyNotes;
  const rows: { label: string; value: (m: keyof typeof props) => string }[] = [
    { label: "Density (g/cc)", value: (m) => String(props[m].density_g_cc) },
    { label: "Weight vs steel", value: (m) => `${props[m].weight_vs_steel}×` },
    { label: "Yield (ksi)", value: (m) => String(props[m].yield_ksi) },
    { label: "Tensile (ksi)", value: (m) => String(props[m].uts_ksi) },
    { label: "Modulus (Msi)", value: (m) => String(props[m].modulus_msi) },
    { label: "Springback index", value: (m) => props[m].springback_index.toFixed(2) },
    { label: "Tonnage factor", value: (m) => props[m].tonnage_factor.toFixed(2) },
  ];
  const th = "px-2 sm:px-3 py-2 text-right text-xs font-semibold text-ink/60 bg-cream border-b border-ink/15 align-bottom";

  return (
    <Split>
      <div className="space-y-3">
        <p>
          I pulled published properties for the three materials the shop ran. They explain most of what I saw on the
          floor.
        </p>
        {/* Compact enough that all three materials fit a phone without scrolling */}
        <div className="rounded-md border border-ink/15 bg-cream-raised overflow-hidden">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr>
                <th className={th} />
                {MATERIALS.map((m) => (
                  <th key={m} className={th}>
                    <span className="block text-sm text-ink">{m}</span>
                    <span className="font-normal">{props[m].grade}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-ink/10 last:border-b-0">
                  <td className="px-2 sm:px-3 py-2 text-ink">{row.label}</td>
                  {MATERIALS.map((m) => (
                    <td key={m} className={`px-2 sm:px-3 py-2 text-right text-ink ${num}`}>
                      {row.value(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="border-t border-ink/10 px-3 py-3 text-xs text-ink/60 space-y-1">
            <div>
              <dt className="inline font-semibold">Springback index: </dt>
              <dd className="inline">{notes.springback_index}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Tonnage factor: </dt>
              <dd className="inline">{notes.tonnage_factor}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Weight vs steel: </dt>
              <dd className="inline">{notes.weight_vs_steel}</dd>
            </div>
          </dl>
        </div>
      </div>
      <Prose>
        <p>
          <strong className="text-ink">Copper</strong> took the longest. It&apos;s the heaviest of the three, so getting,
          aligning and placing each part is slower. It also scratches easily, so operators wiped the tooling, laid
          protective film on the die and checked the surface during inspection.
        </p>
        <p>
          <strong className="text-ink">Aluminum</strong> springs back the most for its stiffness. That meant more trial
          bends to dial in the first part and more parts coming off at the wrong angle, so its setup ran longer than
          steel&apos;s.
        </p>
        <p>
          <strong className="text-ink">Steel</strong> needs the most bending force, so it ends up on the bigger
          machines. It springs back the least, though, which makes setup quicker and
          scrap rare.
        </p>
        <p className="text-sm italic text-ink/60">
          I don&apos;t know the exact grades the shop used. These are common grades for each material.
        </p>
      </Prose>
    </Split>
  );
}

export function Sources() {
  const sources = meta.materialPropertyNotes.sources;
  return (
    <Section id="sources" title="Sources for material data" collapsible>
      <ul className="grid gap-x-12 gap-y-2 text-sm list-disc pl-5 md:grid-cols-2">
        {sources.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </Section>
  );
}
