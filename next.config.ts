import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Strict mode mounts every component twice in development. The 3D viewer's
  // WebGL context doesn't survive that, so CAD models showed up blank in dev.
  reactStrictMode: false,
};

export default nextConfig;
