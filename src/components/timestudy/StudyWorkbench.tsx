"use client";

import { useState } from "react";
import Eyebrow from "../ui/Eyebrow";
import TimeStudySheet from "./TimeStudySheet";
import JobTimeCalculator from "./JobTimeCalculator";
import { studies } from "./data";

// The viewer and calculator share the selected study, so the calculator can check
// its prediction against whichever study is open on the sheet
export default function StudyWorkbench() {
  const [studyId, setStudyId] = useState(studies[0].id);
  const [machine, setMachine] = useState("");
  const study = studies.find((s) => s.id === studyId) ?? studies[0];

  // Switching machines opens that machine's first study unless the open one already ran on it
  const chooseMachine = (next: string) => {
    setMachine(next);
    if (next && study.machine !== next) {
      const first = studies.find((s) => s.machine === next);
      if (first) setStudyId(first.id);
    }
  };

  return (
    <>
      <section id="calculator" className="px-6 py-14 md:py-16 border-t border-ink/10">
        <div className="max-w-6xl mx-auto">
          <Eyebrow>Job Time Calculator</Eyebrow>
          <p className="mt-3 max-w-[70ch] text-ink/75 leading-relaxed">
            Estimates a job from the three things that drove time in the studies: material,
            thickness, and bends per part.
          </p>
          <div className="mt-6">
            <JobTimeCalculator study={study} />
          </div>
        </div>
      </section>

      <section id="time-study" className="px-6 py-14 md:py-16 border-t border-ink/10">
        <div className="max-w-6xl mx-auto">
          <Eyebrow>Time Study Viewer</Eyebrow>
          <p className="mt-3 max-w-[70ch] text-ink/75 leading-relaxed">
            Each study breaks a press brake job into setup, a timed cycle for every part, and
            cleanup. Filter by machine and pick one to see the sheet as it was recorded on the floor.
          </p>
          <div className="mt-6">
            <TimeStudySheet study={study} onSelect={setStudyId} machine={machine} onMachine={chooseMachine} />
          </div>
        </div>
      </section>
    </>
  );
}
