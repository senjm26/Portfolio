import { ImageResponse } from "next/og";
import { analysis, meta, model } from "@/components/timestudy/data";
import { formatHMm, predictJobTime } from "@/lib/jobTime";

// Share card: the calculator's result for the worked example, drawn from the dataset
export const alt = "Press brake job time calculator: estimated job time split into setup, run and cleanup";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const ex = model.workedExample;
  const p = predictJobTime(model, { material: ex.material, thicknessIn: ex.thicknessIn, bends: ex.bends, quantity: ex.quantity });
  const parts = [
    { label: "Setup", seconds: p.setupSeconds, color: "#ff7a2e" },
    { label: "Run", seconds: p.runSeconds, color: "#1f5fae" },
    { label: "Cleanup", seconds: p.cleanupSeconds, color: "#9a9ca0" },
  ];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f3f4f6", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 30, color: "#1f5fae", fontWeight: 700 }}>Production engineering internship project</div>
        <div style={{ display: "flex", fontSize: 68, color: "#15171a", fontWeight: 700, marginTop: 8 }}>Press brake job time calculator</div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 40, background: "#fafbfc", border: "2px solid #d6d8dc", borderRadius: 16, padding: 40 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#55585d" }}>
            {`${ex.material}, ${ex.thicknessIn.toFixed(3)} in, ${ex.bends} bends, ${ex.quantity} parts`}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", marginTop: 12 }}>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 700, color: "#15171a" }}>{formatHMm(p.totalSeconds)}</div>
            <div style={{ display: "flex", fontSize: 30, color: "#55585d", marginLeft: 16 }}>total job time (h:mm)</div>
          </div>
          <div style={{ display: "flex", height: 40, marginTop: 20, borderRadius: 6, overflow: "hidden" }}>
            {parts.map((part) => (
              <div key={part.label} style={{ display: "flex", width: `${(part.seconds / p.totalSeconds) * 100}%`, background: part.color, borderRight: "4px solid #fafbfc" }} />
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 24, color: "#55585d" }}>
            {parts.map((part) => (
              <div key={part.label} style={{ display: "flex", alignItems: "center", marginRight: 36 }}>
                <div style={{ display: "flex", width: 18, height: 18, background: part.color, borderRadius: 3, marginRight: 10 }} />
                {`${part.label} ${Math.round(part.seconds / 60)} min`}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", marginTop: "auto", fontSize: 26, color: "#55585d" }}>
          {`~${meta.studyCount} time studies · ${meta.machines.length} press brakes · ~${Math.round(analysis.meanTotalErrorPct)}% average error on demo data`}
        </div>
      </div>
    ),
    size
  );
}
