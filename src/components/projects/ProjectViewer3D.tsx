"use client";

import CADViewer from "../cad/CADViewer";

// Each viewer takes an equal share of the row and the full height of its parent.
// min-w-0 stops a canvas from sizing itself off its own default width.
export default function ProjectViewer3D({
  modelPath,
  explodedModelPath,
  cameraMargin,
}: {
  modelPath: string;
  explodedModelPath?: string;
  renderImage?: string;
  cameraMargin?: number;
}) {
  return (
    <div className="flex flex-col md:flex-row gap-4 w-full h-full">
      <div className="flex-1 min-w-0 h-full">
        <CADViewer modelPath={modelPath} cameraMargin={cameraMargin} />
      </div>
      {explodedModelPath && (
        <div className="flex-1 min-w-0 h-full">
          <CADViewer modelPath={explodedModelPath} cameraMargin={cameraMargin} />
        </div>
      )}
    </div>
  );
}
