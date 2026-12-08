"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Model from "./Model";

export default function CADViewer({
  modelPath,
  cameraMargin,
}: {
  modelPath: string;
  cameraMargin?: number;
}) {
  return (
    // The canvas is pinned to this box rather than sized by its contents, so it
    // always fills the frame it's given
    <div className="relative w-full h-full min-h-[260px] bg-[#d5d8dc] rounded-xl shadow-inner overflow-hidden">
  <div className="absolute inset-3">
      <Canvas
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        camera={{ fov: 45, position: [0, 0, 6] }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              console.log("WebGL context lost");
            },
            false
          );
        }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 10]} intensity={0.9} />
        <directionalLight position={[-5, -3, 5]} intensity={0.4} />
        <directionalLight position={[0, 5, -10]} intensity={0.3} />

        <Model path={modelPath} margin={cameraMargin} />

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
      </div>
</div>
  );
}
