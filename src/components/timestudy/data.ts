import raw from "@/data/press-brake-model.json";
import type { LinearModel, Material } from "@/lib/jobTime";

// Typed view of the synthetic press brake dataset. This module carries only meta, model
// and analysis (press-brake-model.json, built by scripts/build-press-brake-model.mjs);
// the studies load lazily through studies.ts.
export interface StepTime {
  step: string;
  seconds: number;
}

export interface Delay extends StepTime {
  note: string;
}

export interface TimeStudy {
  id: string;
  date: string;
  workOrder: string;
  partNumber: string;
  machine: string;
  operator: string;
  material: Material;
  thicknessIn: number;
  bendsPerPart: number;
  quantity: number; // every run cycle is a good part
  partsScrapped: number; // pieces scrapped while dialing in the first part (setup)
  setup: StepTime[];
  run: { steps: string[]; cycles: number[][] };
  cleanup: StepTime[];
  delays: Delay[];
  observations: string[];
  totals: {
    setupSeconds: number;
    runSeconds: number;
    secondsPerPart: number;
    cleanupSeconds: number;
    delaySeconds: number;
    standardSeconds: number;
  };
}

export interface FittedModel extends LinearModel {
  standardErrors: Record<string, number>;
  r2: number;
  meanAbsPctError: number;
  residualStdSeconds: number;
}

// Setup and cleanup steps carry one cv (across jobs). Run steps carry two: how much
// they vary part to part inside a job, and how much they shift between jobs.
export interface StepStat {
  mean: number;
  std: number;
  min: number;
  max: number;
  cv?: number;
  cvWithinJob?: number;
  cvAcrossJobs?: number;
  behavior: "consistent" | "variable";
}

export interface MaterialProperties {
  grade: string;
  density_g_cc: number;
  yield_ksi: number;
  uts_ksi: number;
  modulus_msi: number;
  weight_vs_steel: number;
  springback_index: number;
  tonnage_factor: number;
}

export interface Dataset {
  meta: Omit<typeof raw.meta, "materialProperties"> & { materialProperties: Record<Material, MaterialProperties> };
  model: {
    method: string;
    features: Record<string, string>;
    baselineMaterial: Material;
    setupSeconds: FittedModel;
    secondsPerPart: FittedModel;
    cleanupSeconds: LinearModel & { note: string };
    testedAndDropped: string;
    totalFormula: string;
    workedExample: {
      material: Material;
      thicknessIn: number;
      bends: number;
      quantity: number;
      setupSeconds: number;
      secondsPerPart: number;
      cleanupSeconds: number;
      totalSeconds: number;
    };
  };
  analysis: {
    stepStats: Record<"setup" | "run" | "cleanup", Record<string, StepStat>>;
    stepStatsNote: string;
    correlations: Record<string, Record<string, number>>;
    byMaterial: Record<
      Material,
      { studies: number; avgSetupSeconds: number; avgSecondsPerPart: number; avgScrapPerJob: number; pctJobsWithScrap: number }
    >;
    hiddenFactors: string;
    meanTotalErrorPct: number;
    within10Pct: number;
  };
}

const data = raw as unknown as Dataset;

export const { meta, model, analysis } = data;

// 0.09 -> "0.090"
export const formatThickness = (inches: number) => inches.toFixed(3);

// The study the viewer and calculator open on: a copper job with first-part scrap and one
// over-bent and one under-bent part in the run, predicted within about 1%
export const DEFAULT_STUDY_ID = "PB-TS-057";

// 0.615 -> "0.62" (toFixed would give 0.61 from the float)
export const twoPlaces = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
