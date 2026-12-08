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
            While timing, I asked questions and wrote down anything unusual: hunting for tooling, hammering out an
            under-bent angle, scrapped parts, waiting on QC. Real delays like meetings or a wrong drawing went in a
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
        </div>
      </Split>
    </Section>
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
          bends on the first part and more angles to hammer out, so its setup ran longer than steel&apos;s.
        </p>
        <p>
          <strong className="text-ink">Steel</strong> needs the most bending force, so it ends up on the bigger
          machines. It springs back the least, though, which makes setup quicker.
        </p>
        <p className="text-sm italic text-ink/60">
          I don&apos;t know the exact grades the shop used. These are common grades for each material.
        </p>
      </Prose>
    </Split>
  );
}

export function Sources() {
  const sources = [
    "Aluminum 5052-H32: Aluminum Association typical values (Protolabs and Gabrian datasheets)",
    "Copper C11000 H02: MakeItFrom.com",
    "ASTM A36: AZoM, Metal Supermarkets",
    "Springback and tonnage factors: The Fabricator (Steve Benson's press brake articles)",
  ];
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
