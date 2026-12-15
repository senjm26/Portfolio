import { ImageResponse } from "next/og";
import { analysis, meta, model } from "@/components/timestudy/data";
import { predictJobTime } from "@/lib/jobTime";

// Share card: the calculator's result for the worked example, drawn from the dataset.
// Link previews show it at about half size, so nothing is under 32px.
export const alt = "Press brake job time calculator: estimated job time split into setup, run and cleanup";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const ex = model.workedExample;
  const p = predictJobTime(model, { material: ex.material, thicknessIn: ex.thicknessIn, bends: ex.bends, quantity: ex.quantity });
  const min = (s: number) => Math.round(s / 60);
  const parts = [
    { label: "Setup", seconds: p.setupSeconds, color: "#ff7a2e" },
    { label: "Run", seconds: p.runSeconds, color: "#1f5fae" },
    { label: "Cleanup", seconds: p.cleanupSeconds, color: "#8a8d92" },
  ];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f3f4f6", padding: "56px 64px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 70, color: "#15171a", fontWeight: 700, lineHeight: 1.05 }}>Press brake job time calculator</div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 36, background: "#ffffff", border: "3px solid #d6d8dc", borderRadius: 20, padding: "32px 40px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 120, fontWeight: 700, color: "#15171a", lineHeight: 1 }}>{`${min(p.totalSeconds)} min`}</div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, fontSize: 36, color: "#3c3f44", lineHeight: 1.25 }}>
              <div style={{ display: "flex" }}>{`${ex.material}, ${+ex.thicknessIn.toFixed(3)} in thick`}</div>
              <div style={{ display: "flex" }}>{`${ex.bends} bends, ${ex.quantity} parts`}</div>
            </div>
          </div>
          <div style={{ display: "flex", height: 48, marginTop: 28, borderRadius: 8, overflow: "hidden" }}>
            {parts.map((part) => (
              <div key={part.label} style={{ display: "flex", width: `${(part.seconds / p.totalSeconds) * 100}%`, background: part.color, borderRight: "5px solid #ffffff" }} />
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 18, fontSize: 34, color: "#3c3f44" }}>
            {parts.map((part) => (
              <div key={part.label} style={{ display: "flex", alignItems: "center", marginRight: 44 }}>
                <div style={{ display: "flex", width: 26, height: 26, background: part.color, borderRadius: 4, marginRight: 12 }} />
                {`${part.label} ${min(part.seconds)} min`}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", marginTop: "auto", fontSize: 34, color: "#1f5fae", fontWeight: 700 }}>
          {`${meta.studyCount} time studies · ${meta.machines.length} press brakes · ~${Math.round(analysis.meanTotalErrorPct)}% average error`}
        </div>
      </div>
    ),
    size
  );
}
