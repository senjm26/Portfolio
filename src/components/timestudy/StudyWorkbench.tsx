"use client";

import { useCallback, useRef, useState } from "react";
import Section from "./Section";
import TimeStudySheet from "./TimeStudySheet";
import JobTimeCalculator from "./JobTimeCalculator";
import SpcSection from "./SpcSection";
import { DEFAULT_STUDY_ID, type TimeStudy } from "./data";
import { loadStudies, useNearViewport, useStudies } from "./studies";

// The calculator, viewer and SPC charts share the selected study: the calculator checks
// its prediction against the study open on the sheet, and a flagged SPC point opens its
// study there. The studies load once the viewer nears the screen, or on "Check against".
export default function StudyWorkbench() {
  const [studyId, setStudyId] = useState(DEFAULT_STUDY_ID);
  const [machine, setMachine] = useState("");
  const [requested, setRequested] = useState(false);
  const viewer = useRef<HTMLDivElement>(null);
  const near = useNearViewport(viewer);
  const studies = useStudies(near || requested);
  const study = studies?.find((s) => s.id === studyId) ?? null;

  // Switching machines opens that machine's first study unless the open one already ran on it
  const chooseMachine = (next: string) => {
    setMachine(next);
    if (next && studies && study?.machine !== next) {
      const first = studies.find((s) => s.machine === next);
      if (first) setStudyId(first.id);
    }
  };

  const getStudy = useCallback(async (): Promise<TimeStudy | undefined> => {
    setRequested(true);
    return (await loadStudies()).find((s) => s.id === studyId);
  }, [studyId]);

  const openStudy = (id: string) => {
    setStudyId(id);
    if (machine && studies?.find((s) => s.id === id)?.machine !== machine) setMachine("");
    // After the new study renders: the calculator's comparison box can close on the same
    // render, which moves the viewer up
    requestAnimationFrame(() => document.getElementById("time-study")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      <Section id="calculator" title="Job time calculator">
        <p className="max-w-[70ch]">
          Estimates a job from the three things that drove time in the studies: material, thickness, and bends per
          part.
        </p>
        <JobTimeCalculator study={study} studyId={studyId} getStudy={getStudy} />
      </Section>

      <Section id="time-study" title="Time study viewer">
        <p className="max-w-[70ch]">
          Each study breaks a press brake job into setup, a timed cycle for every part, and cleanup. Filter by machine
          and pick one to see the sheet as it was recorded on the floor.
        </p>
        <div ref={viewer}>
          {studies && study ? (
            <TimeStudySheet studies={studies} study={study} onSelect={setStudyId} machine={machine} onMachine={chooseMachine} />
          ) : (
            <div className="h-96 animate-pulse rounded-md border border-ink/15 bg-cream-raised p-6 text-sm text-ink/60 motion-reduce:animate-none">
              Loading the time studies...
            </div>
          )}
        </div>
      </Section>

      <SpcSection studies={studies} onOpenStudy={openStudy} />
    </>
  );
}
